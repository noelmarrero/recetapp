import os
import secrets

import mysql.connector
import administracion
from flask import Flask, jsonify, request, send_from_directory, session
from werkzeug.security import check_password_hash, generate_password_hash
from werkzeug.utils import secure_filename

from conexion import consultar_todos, consultar_uno, guardar
from validaciones import validar_receta, validar_registro


CARPETA_PROYECTO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
app = Flask(__name__, static_folder=None)
app.secret_key = os.environ.get("RECETAPP_CLAVE") or secrets.token_hex(32)
app.config["MAX_CONTENT_LENGTH"] = 5 * 1024 * 1024
app.config["SESSION_COOKIE_HTTPONLY"] = True
app.config["SESSION_COOKIE_SAMESITE"] = "Lax"


# Los formularios llegan con fetch desde esta misma página, no desde otros sitios.
@app.before_request
def revisar_origen():
    if request.method == "POST" and request.headers.get("Origin") != request.host_url.rstrip("/"):
        return jsonify(ok=False, mensaje="Abrí la página desde http://127.0.0.1:5000."), 400


@app.after_request
def evitar_cache(respuesta):
    if respuesta.mimetype == "text/html" or request.path.startswith("/api/"):
        respuesta.headers["Cache-Control"] = "no-store"
    respuesta.headers["X-Content-Type-Options"] = "nosniff"
    return respuesta


# Se entregan HTML normales. Python no escribe ni modifica su contenido.
@app.route("/")
def inicio():
    return send_from_directory(CARPETA_PROYECTO, "index.html")


@app.route("/<archivo>")
def abrir_pagina(archivo):
    paginas = ["index.html", "registrarse.html", "iniciar-sesion.html", "perfil.html",
               "publicar-receta.html", "receta.html", "perfil-publico.html", "favoritos.html",
               "admin.html", "admin-recetas.html", "admin-categorias.html", "admin-usuarios.html", "error.html"]
    if archivo not in paginas:
        return send_from_directory(CARPETA_PROYECTO, "error.html"), 404
    return send_from_directory(CARPETA_PROYECTO, archivo)


@app.route("/css/<path:archivo>")
def cargar_css(archivo):
    return send_from_directory(os.path.join(CARPETA_PROYECTO, "css"), archivo)


@app.route("/js/<path:archivo>")
def cargar_js(archivo):
    return send_from_directory(os.path.join(CARPETA_PROYECTO, "js"), archivo)


@app.route("/imagenes/<path:archivo>")
def cargar_imagen(archivo):
    return send_from_directory(os.path.join(CARPETA_PROYECTO, "imagenes"), archivo)


# El id del usuario conectado sale de la sesión, nunca del formulario.
def usuario_actual():
    if "usuario_id" not in session:
        return None
    usuario = consultar_uno("""
        SELECT id, nombre, apellido, mail, usuario, sobre_mi, rol
        FROM usuario WHERE id = %s AND estado = 'activo'
    """, (session["usuario_id"],))
    if usuario is None:
        session.clear()
    return usuario


@app.route("/api/sesion")
def ver_sesion():
    return jsonify(ok=True, usuario=usuario_actual())


# JavaScript envía los datos, Python valida y hace el INSERT.
@app.route("/api/registro", methods=["POST"])
def registrar():
    error = validar_registro(request.form)
    if error != "":
        return jsonify(ok=False, mensaje=error), 400
    mail = request.form["mail"].strip().lower()
    usuario = request.form["usuario"].strip()
    existente = consultar_uno("SELECT id FROM usuario WHERE mail = %s OR usuario = %s", (mail, usuario))
    if existente is not None:
        return jsonify(ok=False, mensaje="El correo o el usuario ya están registrados."), 409
    try:
        guardar("""
            INSERT INTO usuario (nombre, apellido, mail, usuario, contrasenia)
            VALUES (%s, %s, %s, %s, %s)
        """, (request.form["nombre"].strip(), request.form["apellido"].strip(), mail,
              usuario, generate_password_hash(request.form["contrasenia"])))
    except mysql.connector.IntegrityError:
        return jsonify(ok=False, mensaje="El correo o el usuario ya están registrados."), 409
    return jsonify(ok=True), 201


@app.route("/api/login", methods=["POST"])
def iniciar_sesion():
    mail = request.form.get("mail", "").strip().lower()
    contrasenia = request.form.get("contrasenia", "")
    usuario = consultar_uno("SELECT * FROM usuario WHERE mail = %s", (mail,))
    if usuario is None or not check_password_hash(usuario["contrasenia"], contrasenia):
        return jsonify(ok=False, mensaje="El correo o la contraseña son incorrectos."), 400
    if usuario["estado"] != "activo":
        return jsonify(ok=False, mensaje="La cuenta está inactiva."), 400
    session.clear()
    session["usuario_id"] = usuario["id"]
    return jsonify(ok=True)


@app.route("/api/cerrar-sesion", methods=["POST"])
def cerrar_sesion():
    session.clear()
    return jsonify(ok=True)


@app.route("/api/perfil")
def perfil():
    usuario = usuario_actual()
    if usuario is None:
        return jsonify(ok=False, mensaje="Iniciá sesión para ver tu perfil."), 401
    recetas = consultar_todos("SELECT * FROM receta WHERE id_usuario = %s ORDER BY id DESC", (usuario["id"],))
    return jsonify(ok=True, usuario=usuario, recetas=recetas)


@app.route("/api/categorias")
def categorias():
    return jsonify(ok=True, categorias=consultar_todos("SELECT * FROM categoria ORDER BY nombre"))


@app.route("/api/recetas")
def recetas():
    buscar = request.args.get("buscar", "").strip()[:80]
    categoria = request.args.get("categoria", 0, type=int)
    usuario = usuario_actual()
    id_usuario = 0
    if usuario is not None:
        id_usuario = usuario["id"]
    sql = """
        SELECT receta.*, categoria.nombre AS categoria, favorito.id AS id_favorito
        FROM receta INNER JOIN categoria ON receta.id_categoria = categoria.id
        LEFT JOIN favorito ON favorito.id_receta = receta.id AND favorito.id_usuario = %s
        WHERE receta.estado = 'disponible'
    """
    datos = [id_usuario]
    if buscar != "":
        sql = sql + " AND receta.nombre LIKE %s"
        datos.append("%" + buscar + "%")
    if categoria is not None and 0 < categoria <= 2147483647:
        sql = sql + " AND receta.id_categoria = %s"
        datos.append(categoria)
    recetas = consultar_todos(sql + " ORDER BY receta.id DESC", datos)
    return jsonify(ok=True, recetas=recetas)


@app.route("/api/publicar-receta", methods=["POST"])
def publicar_receta():
    usuario = usuario_actual()
    if usuario is None:
        return jsonify(ok=False, mensaje="Iniciá sesión para publicar."), 401
    error = validar_receta(request.form)
    if error != "":
        return jsonify(ok=False, mensaje=error), 400
    categoria = consultar_uno("SELECT id FROM categoria WHERE id = %s", (request.form["id_categoria"],))
    if categoria is None:
        return jsonify(ok=False, mensaje="Esa categoría no existe."), 400
    nombre_imagen = "logo-recetapp.png"
    imagen = request.files.get("imagen")
    if imagen and imagen.filename != "":
        extension = os.path.splitext(secure_filename(imagen.filename))[1].lower()
        if extension not in [".jpg", ".jpeg", ".png", ".webp"]:
            return jsonify(ok=False, mensaje="Elegí una imagen JPG, PNG o WEBP."), 400
        nombre_imagen = secrets.token_hex(8) + extension
        imagen.save(os.path.join(CARPETA_PROYECTO, "imagenes", nombre_imagen))
    id_receta = guardar("""
        INSERT INTO receta (id_usuario, id_categoria, nombre, descripcion, ingredientes,
                            preparacion, tiempo, porciones, dificultad, estado, imagen)
        VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, 'disponible', %s)
    """, (usuario["id"], request.form["id_categoria"], request.form["nombre"].strip(),
          request.form["descripcion"].strip(), request.form["ingredientes"].strip(),
          request.form["preparacion"].strip(), request.form["tiempo"], request.form["porciones"],
          request.form["dificultad"], nombre_imagen))
    return jsonify(ok=True, id_receta=id_receta), 201


@app.route("/api/receta")
def ver_receta():
    id_receta = request.args.get("id", 0, type=int)
    if id_receta is None or not 1 <= id_receta <= 2147483647:
        return jsonify(ok=False, mensaje="Elegí una receta válida."), 404
    receta = consultar_uno("""
        SELECT receta.*, categoria.nombre AS categoria,
               usuario.nombre AS autor_nombre, usuario.apellido AS autor_apellido
        FROM receta INNER JOIN categoria ON receta.id_categoria = categoria.id
        INNER JOIN usuario ON receta.id_usuario = usuario.id
        WHERE receta.id = %s AND receta.estado = 'disponible'
    """, (id_receta,))
    if receta is None:
        return jsonify(ok=False, mensaje="La receta no existe o no está disponible."), 404
    comentarios = consultar_todos("""
        SELECT comentario.contenido, comentario.fechahora, usuario.nombre, usuario.apellido
        FROM comentario INNER JOIN usuario ON comentario.id_usuario = usuario.id
        WHERE comentario.id_receta = %s ORDER BY comentario.id DESC
    """, (id_receta,))
    for comentario in comentarios:
        comentario["fechahora"] = comentario["fechahora"].strftime("%d/%m/%Y %H:%M")
    usuario = usuario_actual()
    favorita = None
    if usuario is not None:
        favorita = consultar_uno("SELECT id FROM favorito WHERE id_usuario = %s AND id_receta = %s", (usuario["id"], id_receta))
    return jsonify(ok=True, receta=receta, comentarios=comentarios, es_favorita=favorita is not None)


@app.route("/api/comentarios", methods=["POST"])
def comentar():
    usuario = usuario_actual()
    if usuario is None:
        return jsonify(ok=False, mensaje="Iniciá sesión para comentar."), 401
    id_receta = request.form.get("id_receta", 0, type=int)
    contenido = request.form.get("contenido", "").strip()
    if contenido == "" or len(contenido) > 1000:
        return jsonify(ok=False, mensaje="Escribí entre 1 y 1000 caracteres."), 400
    if id_receta is None or not 1 <= id_receta <= 2147483647:
        return jsonify(ok=False, mensaje="La receta no es válida."), 400
    receta = consultar_uno("SELECT id FROM receta WHERE id = %s AND estado = 'disponible'", (id_receta,))
    if receta is None:
        return jsonify(ok=False, mensaje="La receta no está disponible."), 404
    guardar("INSERT INTO comentario (id_usuario, id_receta, contenido) VALUES (%s, %s, %s)", (usuario["id"], id_receta, contenido))
    return jsonify(ok=True), 201


@app.route("/api/estado-receta", methods=["POST"])
def cambiar_estado_propio():
    usuario = usuario_actual()
    if usuario is None:
        return jsonify(ok=False, mensaje="Iniciá sesión."), 401
    id_receta = request.form.get("id_receta", 0, type=int)
    estado = request.form.get("estado", "")
    if id_receta is None or not 1 <= id_receta <= 2147483647 or estado not in ["disponible", "no_disponible"]:
        return jsonify(ok=False, mensaje="La receta o el estado no son válidos."), 400
    receta = consultar_uno("SELECT id FROM receta WHERE id = %s AND id_usuario = %s AND estado != 'en_revision'", (id_receta, usuario["id"]))
    if receta is None:
        return jsonify(ok=False, mensaje="No podés cambiar esa receta."), 400
    guardar("UPDATE receta SET estado = %s WHERE id = %s AND id_usuario = %s", (estado, id_receta, usuario["id"]))
    return jsonify(ok=True, mensaje="Estado guardado.")


@app.route("/api/favoritos")
def favoritos():
    usuario = usuario_actual()
    if usuario is None:
        return jsonify(ok=False, mensaje="Iniciá sesión."), 401
    recetas = consultar_todos("""
        SELECT receta.* FROM favorito INNER JOIN receta ON favorito.id_receta = receta.id
        WHERE favorito.id_usuario = %s ORDER BY favorito.id DESC
    """, (usuario["id"],))
    return jsonify(ok=True, recetas=recetas)


@app.route("/api/favorito", methods=["POST"])
def cambiar_favorito():
    usuario = usuario_actual()
    if usuario is None:
        return jsonify(ok=False, mensaje="Iniciá sesión."), 401
    id_receta = request.form.get("id_receta", 0, type=int)
    if id_receta is None or not 1 <= id_receta <= 2147483647:
        return jsonify(ok=False, mensaje="La receta no es válida."), 400
    favorito = consultar_uno("SELECT id FROM favorito WHERE id_usuario = %s AND id_receta = %s", (usuario["id"], id_receta))
    if favorito is not None:
        guardar("DELETE FROM favorito WHERE id = %s", (favorito["id"],))
    else:
        receta = consultar_uno("SELECT id FROM receta WHERE id = %s AND estado = 'disponible'", (id_receta,))
        if receta is None:
            return jsonify(ok=False, mensaje="La receta no está disponible."), 404
        try:
            guardar("INSERT INTO favorito (id_usuario, id_receta) VALUES (%s, %s)", (usuario["id"], id_receta))
        except mysql.connector.IntegrityError:
            return jsonify(ok=False, mensaje="La receta ya estaba guardada."), 409
    return jsonify(ok=True)


@app.route("/api/perfil-publico")
def perfil_publico():
    id_usuario = request.args.get("id", 0, type=int)
    if id_usuario is None or not 1 <= id_usuario <= 2147483647:
        return jsonify(ok=False, mensaje="El perfil no es válido."), 404
    usuario = consultar_uno("SELECT id, nombre, apellido, usuario, sobre_mi FROM usuario WHERE id = %s AND estado = 'activo'", (id_usuario,))
    if usuario is None:
        return jsonify(ok=False, mensaje="El perfil no está disponible."), 404
    recetas = consultar_todos("SELECT * FROM receta WHERE id_usuario = %s AND estado = 'disponible' ORDER BY id DESC", (id_usuario,))
    return jsonify(ok=True, usuario=usuario, recetas=recetas)


# Las opciones de administración están separadas en otro archivo.
@app.route("/api/admin")
def panel_admin():
    return administracion.panel()


@app.route("/api/admin/recetas")
def admin_recetas():
    return administracion.recetas()


@app.route("/api/admin/estado-receta", methods=["POST"])
def admin_estado_receta():
    return administracion.cambiar_estado_receta()


@app.route("/api/admin/categorias", methods=["GET", "POST"])
def admin_categorias():
    return administracion.categorias()


@app.route("/api/admin/eliminar-categoria", methods=["POST"])
def admin_eliminar_categoria():
    return administracion.eliminar_categoria()


@app.route("/api/admin/usuarios")
def admin_usuarios():
    return administracion.usuarios()


@app.route("/api/admin/estado-usuario", methods=["POST"])
def admin_estado_usuario():
    return administracion.cambiar_estado_usuario()


@app.errorhandler(mysql.connector.Error)
def error_base(error):
    app.logger.error("Error de MySQL: %s", error)
    return jsonify(ok=False, mensaje="No se pudo consultar la base de datos. Revisá MySQL en XAMPP y conexion.py."), 503


@app.errorhandler(413)
def archivo_grande(error):
    return jsonify(ok=False, mensaje="El formulario supera los 5 MB. Elegí una imagen más pequeña."), 413


@app.errorhandler(404)
def pagina_no_encontrada(error):
    if request.path.startswith("/api/"):
        return jsonify(ok=False, mensaje="Esa dirección no existe."), 404
    return send_from_directory(CARPETA_PROYECTO, "error.html"), 404


if __name__ == "__main__":
    app.run(debug=True)

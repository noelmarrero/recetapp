import os
import secrets

import mysql.connector
from flask import Flask, flash, jsonify, redirect, render_template, request, send_from_directory, session
from werkzeug.security import check_password_hash, generate_password_hash
from werkzeug.utils import secure_filename

from conexion import consultar_todos, consultar_uno, guardar
from validaciones import validar_receta, validar_registro


# Los HTML siguen en la raíz. No hay carpetas templates ni static.
CARPETA_PROYECTO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
app = Flask(__name__, template_folder=CARPETA_PROYECTO, static_folder=None)
app.secret_key = os.environ.get("RECETAPP_CLAVE") or secrets.token_hex(32)
app.config["MAX_CONTENT_LENGTH"] = 5 * 1024 * 1024
app.config["SESSION_COOKIE_HTTPONLY"] = True
app.config["SESSION_COOKIE_SAMESITE"] = "Lax"


# Un token vincula cada formulario POST con la sesión que lo abrió.
@app.before_request
def revisar_formularios():
    if "token" not in session:
        session["token"] = secrets.token_hex(16)

    if request.method == "POST":
        token = request.form.get("token", "")
        if not token.isascii() or not secrets.compare_digest(token, session["token"]):
            if request.path.startswith("/api/"):
                return jsonify(ok=False, mensaje="Recargá la página e intentá de nuevo."), 403
            return render_template("error.html", mensaje="El formulario venció. Volvé a abrir la página."), 403


# Evita guardar el perfil en la caché y ayuda a interpretar la prueba de logout.
@app.after_request
def configurar_respuesta(respuesta):
    if respuesta.mimetype == "text/html" or request.path.startswith("/api/"):
        respuesta.headers["Cache-Control"] = "no-store"
    respuesta.headers["X-Content-Type-Options"] = "nosniff"
    return respuesta


@app.route("/css/<path:archivo>")
def cargar_css(archivo):
    return send_from_directory(os.path.join(CARPETA_PROYECTO, "css"), archivo)


@app.route("/js/<path:archivo>")
def cargar_js(archivo):
    return send_from_directory(os.path.join(CARPETA_PROYECTO, "js"), archivo)


@app.route("/imagenes/<path:archivo>")
def cargar_imagen(archivo):
    return send_from_directory(os.path.join(CARPETA_PROYECTO, "imagenes"), archivo)


# El usuario se obtiene de la cookie de sesión, no de un id escrito en la URL.
def usuario_actual():
    if "usuario_id" not in session:
        return None

    usuario = consultar_uno("""
        SELECT id, nombre, apellido, mail, usuario, sobre_mi
        FROM usuario WHERE id = %s AND estado = 'activo'
    """, (session["usuario_id"],))

    if usuario is None:
        session.clear()
    return usuario


# GET: buscar y filtrar vuelve a consultar la base y genera otro HTML.
@app.route("/")
@app.route("/index.html")
def inicio():
    buscar = request.args.get("buscar", "").strip()[:80]
    categoria = request.args.get("categoria", 0, type=int)
    categorias = consultar_todos("SELECT * FROM categoria ORDER BY nombre")
    sql = """
        SELECT receta.*, categoria.nombre AS categoria
        FROM receta INNER JOIN categoria ON receta.id_categoria = categoria.id
        WHERE receta.estado = 'disponible'
    """
    datos = []

    if buscar != "":
        sql = sql + " AND receta.nombre LIKE %s"
        datos.append("%" + buscar + "%")
    if categoria is not None and 0 < categoria <= 2147483647:
        sql = sql + " AND receta.id_categoria = %s"
        datos.append(categoria)

    sql = sql + " ORDER BY receta.fechahora DESC, receta.id DESC"
    recetas = consultar_todos(sql, datos)
    return render_template("index.html", recetas=recetas, categorias=categorias,
                           buscar=buscar, categoria_elegida=categoria)


# GET muestra el formulario. POST valida e inserta el usuario.
@app.route("/registrarse.html", methods=["GET", "POST"])
def registrarse():
    error = ""
    if request.method == "POST":
        error = validar_registro(request.form)
        if error == "":
            mail = request.form["mail"].strip().lower()
            nombre_usuario = request.form["usuario"].strip()
            existente = consultar_uno("SELECT id FROM usuario WHERE mail = %s OR usuario = %s",
                                      (mail, nombre_usuario))
            if existente is not None:
                error = "El correo o el nombre de usuario ya están registrados."
            else:
                try:
                    guardar("""
                        INSERT INTO usuario (nombre, apellido, mail, usuario, contrasenia)
                        VALUES (%s, %s, %s, %s, %s)
                    """, (request.form["nombre"].strip(), request.form["apellido"].strip(),
                          mail, nombre_usuario, generate_password_hash(request.form["contrasenia"])))
                    flash("Cuenta creada. Ahora podés iniciar sesión.")
                    return redirect("/iniciar-sesion.html")
                except mysql.connector.IntegrityError:
                    error = "El correo o el nombre de usuario ya están registrados."
    return render_template("registrarse.html", error=error)


@app.route("/iniciar-sesion.html", methods=["GET", "POST"])
def iniciar_sesion():
    error = ""
    if request.method == "POST":
        mail = request.form.get("mail", "").strip().lower()
        contrasenia = request.form.get("contrasenia", "")
        usuario = consultar_uno("SELECT * FROM usuario WHERE mail = %s", (mail,))

        if usuario is None or not check_password_hash(usuario["contrasenia"], contrasenia):
            error = "El correo o la contraseña son incorrectos."
        elif usuario["estado"] != "activo":
            error = "La cuenta se encuentra inactiva."
        else:
            session.clear()
            session["usuario_id"] = usuario["id"]
            session["usuario"] = usuario["usuario"]
            return redirect("/perfil.html")
    return render_template("iniciar-sesion.html", error=error)


# Se usa POST porque cerrar sesión modifica el estado de la sesión.
@app.route("/cerrar-sesion", methods=["POST"])
def cerrar_sesion():
    session.clear()
    return redirect("/index.html")


@app.route("/perfil.html")
def perfil():
    usuario = usuario_actual()
    if usuario is None:
        flash("Iniciá sesión para ver tu perfil.")
        return redirect("/iniciar-sesion.html")

    recetas = consultar_todos("SELECT * FROM receta WHERE id_usuario = %s ORDER BY id DESC",
                              (usuario["id"],))
    return render_template("perfil.html", usuario=usuario, recetas=recetas)


@app.route("/publicar-receta.html", methods=["GET", "POST"])
def publicar_receta():
    usuario = usuario_actual()
    if usuario is None:
        flash("Iniciá sesión para cargar una receta.")
        return redirect("/iniciar-sesion.html")

    categorias = consultar_todos("SELECT * FROM categoria ORDER BY nombre")
    error = ""
    if request.method == "POST":
        error = validar_receta(request.form)
        if error == "":
            categoria = consultar_uno("SELECT id FROM categoria WHERE id = %s",
                                      (request.form["id_categoria"],))
            if categoria is None:
                error = "La categoría seleccionada no existe."

        nombre_imagen = "logo-recetapp.png"
        imagen = request.files.get("imagen")
        if error == "" and imagen and imagen.filename != "":
            nombre = secure_filename(imagen.filename)
            extension = os.path.splitext(nombre)[1].lower()
            if extension not in [".jpg", ".jpeg", ".png", ".webp"]:
                error = "La imagen debe ser JPG, PNG o WEBP."
            else:
                nombre_imagen = secrets.token_hex(8) + extension
                imagen.save(os.path.join(CARPETA_PROYECTO, "imagenes", nombre_imagen))

        if error == "":
            id_receta = guardar("""
                INSERT INTO receta (id_usuario, id_categoria, nombre, descripcion,
                    ingredientes, preparacion, tiempo, porciones, dificultad, estado, imagen)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, 'disponible', %s)
            """, (usuario["id"], request.form["id_categoria"], request.form["nombre"].strip(),
                  request.form["descripcion"].strip(), request.form["ingredientes"].strip(),
                  request.form["preparacion"].strip(), request.form["tiempo"],
                  request.form["porciones"], request.form["dificultad"], nombre_imagen))
            flash("La receta se cargó correctamente.")
            return redirect("/receta.html?id=" + str(id_receta))
    return render_template("publicar-receta.html", categorias=categorias, error=error)


# El id de la URL identifica una receta pública, no una cuenta conectada.
@app.route("/receta.html")
def ver_receta():
    id_receta = request.args.get("id", type=int)
    if id_receta is None or not 1 <= id_receta <= 2147483647:
        return render_template("error.html", mensaje="Elegí una receta válida."), 404

    receta = consultar_uno("""
        SELECT receta.*, categoria.nombre AS categoria,
               usuario.nombre AS autor_nombre, usuario.apellido AS autor_apellido
        FROM receta INNER JOIN categoria ON receta.id_categoria = categoria.id
        INNER JOIN usuario ON receta.id_usuario = usuario.id
        WHERE receta.id = %s AND receta.estado = 'disponible'
    """, (id_receta,))
    if receta is None:
        return render_template("error.html", mensaje="La receta no existe o no está disponible."), 404

    comentarios = consultar_todos("""
        SELECT comentario.*, usuario.nombre, usuario.apellido
        FROM comentario INNER JOIN usuario ON comentario.id_usuario = usuario.id
        WHERE comentario.id_receta = %s ORDER BY comentario.id DESC
    """, (id_receta,))

    ingredientes = []
    for ingrediente in receta["ingredientes"].splitlines():
        if ingrediente.strip() != "":
            ingredientes.append(ingrediente.strip())

    pasos = []
    for paso in receta["preparacion"].splitlines():
        if paso.strip() != "":
            pasos.append(paso.strip())

    return render_template("receta.html", receta=receta, comentarios=comentarios,
                           ingredientes=ingredientes, pasos=pasos, usuario=usuario_actual())


# AJAX: recibe un formulario, guarda el comentario y responde JSON, no un HTML.
@app.route("/api/comentarios", methods=["POST"])
def comentar():
    usuario = usuario_actual()
    if usuario is None:
        return jsonify(ok=False, mensaje="La sesión terminó. Volvé a iniciar sesión."), 401

    id_receta = request.form.get("id_receta", type=int)
    contenido = request.form.get("contenido", "").strip()
    if contenido == "" or len(contenido) > 1000:
        return jsonify(ok=False, mensaje="Escribí un comentario de entre 1 y 1000 caracteres."), 400
    if id_receta is None or not 1 <= id_receta <= 2147483647:
        return jsonify(ok=False, mensaje="La receta indicada no es válida."), 400

    receta = consultar_uno("SELECT id FROM receta WHERE id = %s AND estado = 'disponible'", (id_receta,))
    if receta is None:
        return jsonify(ok=False, mensaje="La receta ya no está disponible."), 404

    id_comentario = guardar("INSERT INTO comentario (id_usuario, id_receta, contenido) VALUES (%s, %s, %s)",
                            (usuario["id"], id_receta, contenido))
    comentario = consultar_uno("SELECT fechahora FROM comentario WHERE id = %s", (id_comentario,))
    return jsonify(ok=True, comentario={
        "autor": usuario["nombre"] + " " + usuario["apellido"],
        "contenido": contenido,
        "fecha": comentario["fechahora"].strftime("%d/%m/%Y %H:%M")
    }), 201


# Tratamiento básico de errores sin mostrar credenciales ni consultas al visitante.
@app.errorhandler(mysql.connector.Error)
def error_base(error):
    app.logger.error("Error de MySQL: %s", error)
    mensaje = "No se pudo completar la consulta. Revisá MySQL en XAMPP y la configuración de conexion.py."
    if request.path.startswith("/api/"):
        return jsonify(ok=False, mensaje=mensaje), 503
    return render_template("error.html", mensaje=mensaje), 503


@app.errorhandler(413)
def archivo_grande(error):
    if request.path.startswith("/api/"):
        return jsonify(ok=False, mensaje="El formulario supera el límite de 5 MB."), 413
    return render_template("error.html", mensaje="El formulario supera el límite de 5 MB. Elegí una imagen más pequeña."), 413


@app.errorhandler(404)
def pagina_no_encontrada(error):
    return render_template("error.html", mensaje="La página solicitada no existe."), 404


if __name__ == "__main__":
    app.run(debug=True)

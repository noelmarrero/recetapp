import mysql.connector
from flask import jsonify, request, session

from conexion import consultar_todos, consultar_uno, guardar


# Ocultar un enlace no alcanza: Python también revisa el permiso en la base.
def es_administrador():
    if "usuario_id" not in session:
        return False
    usuario = consultar_uno("SELECT id FROM usuario WHERE id = %s AND rol = 'admin' AND estado = 'activo'", (session["usuario_id"],))
    return usuario is not None


def acceso_denegado():
    if "usuario_id" not in session:
        return jsonify(ok=False, mensaje="Iniciá sesión."), 401
    return jsonify(ok=False, mensaje="No tenés permiso de administrador."), 403


def panel():
    if not es_administrador():
        return acceso_denegado()
    return jsonify(ok=True)


def recetas():
    if not es_administrador():
        return acceso_denegado()
    recetas = consultar_todos("""
        SELECT receta.*, categoria.nombre AS categoria, usuario.usuario AS autor_usuario
        FROM receta INNER JOIN categoria ON receta.id_categoria = categoria.id
        INNER JOIN usuario ON receta.id_usuario = usuario.id ORDER BY receta.id DESC
    """)
    return jsonify(ok=True, recetas=recetas)


def cambiar_estado_receta():
    if not es_administrador():
        return acceso_denegado()
    id_receta = request.form.get("id_receta", 0, type=int)
    estado = request.form.get("estado", "")
    if id_receta is None or not 1 <= id_receta <= 2147483647 or estado not in ["disponible", "no_disponible", "en_revision"]:
        return jsonify(ok=False, mensaje="La receta o el estado no son válidos."), 400
    receta = consultar_uno("SELECT id FROM receta WHERE id = %s", (id_receta,))
    if receta is None:
        return jsonify(ok=False, mensaje="La receta no existe."), 404
    guardar("UPDATE receta SET estado = %s WHERE id = %s", (estado, id_receta))
    return jsonify(ok=True, mensaje="Estado de la receta guardado.")


def categorias():
    if not es_administrador():
        return acceso_denegado()
    if request.method == "POST":
        nombre = request.form.get("nombre", "").strip()
        if nombre == "" or len(nombre) > 30:
            return jsonify(ok=False, mensaje="Escribí entre 1 y 30 caracteres."), 400
        try:
            guardar("INSERT INTO categoria (nombre) VALUES (%s)", (nombre,))
        except mysql.connector.IntegrityError:
            return jsonify(ok=False, mensaje="Esa categoría ya existe."), 409
        return jsonify(ok=True, mensaje="Categoría creada."), 201
    categorias = consultar_todos("SELECT * FROM categoria ORDER BY nombre")
    return jsonify(ok=True, categorias=categorias)


def eliminar_categoria():
    if not es_administrador():
        return acceso_denegado()
    id_categoria = request.form.get("id_categoria", 0, type=int)
    if id_categoria is None or not 1 <= id_categoria <= 2147483647:
        return jsonify(ok=False, mensaje="La categoría no es válida."), 400
    try:
        guardar("DELETE FROM categoria WHERE id = %s", (id_categoria,))
    except mysql.connector.IntegrityError:
        return jsonify(ok=False, mensaje="No se puede eliminar una categoría que tiene recetas."), 409
    return jsonify(ok=True, mensaje="Categoría eliminada.")


def usuarios():
    if not es_administrador():
        return acceso_denegado()
    usuarios = consultar_todos("""
        SELECT usuario.id, usuario.nombre, usuario.apellido, usuario.usuario,
               usuario.estado, usuario.rol, COUNT(receta.id) AS cantidad_recetas
        FROM usuario LEFT JOIN receta ON usuario.id = receta.id_usuario
        GROUP BY usuario.id, usuario.nombre, usuario.apellido, usuario.usuario, usuario.estado, usuario.rol
        ORDER BY usuario.nombre, usuario.apellido
    """)
    return jsonify(ok=True, usuarios=usuarios, id_actual=session["usuario_id"])


def cambiar_estado_usuario():
    if not es_administrador():
        return acceso_denegado()
    id_usuario = request.form.get("id_usuario", 0, type=int)
    estado = request.form.get("estado", "")
    if id_usuario is None or not 1 <= id_usuario <= 2147483647 or estado not in ["activo", "inactivo"]:
        return jsonify(ok=False, mensaje="El usuario o el estado no son válidos."), 400
    if id_usuario == session["usuario_id"]:
        return jsonify(ok=False, mensaje="No podés desactivar tu propia cuenta desde el panel."), 400
    usuario = consultar_uno("SELECT id FROM usuario WHERE id = %s", (id_usuario,))
    if usuario is None:
        return jsonify(ok=False, mensaje="Ese usuario no existe."), 404
    guardar("UPDATE usuario SET estado = %s WHERE id = %s", (estado, id_usuario))
    return jsonify(ok=True, mensaje="Estado del usuario guardado.")

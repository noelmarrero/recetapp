import re


# Estas validaciones se repiten en el servidor porque el JS se puede saltear.
# Devuelven un mensaje de error, o una cadena vacía si está todo bien.
def validar_registro(formulario):
    nombre = formulario.get("nombre", "").strip()
    apellido = formulario.get("apellido", "").strip()
    correo = formulario.get("mail", "").strip()
    usuario = formulario.get("usuario", "").strip()
    contrasenia = formulario.get("contrasenia", "")
    repetir = formulario.get("repetir_contrasenia", "")

    if nombre == "" or len(nombre) > 30:
        return "El nombre es obligatorio y admite hasta 30 caracteres."
    if apellido == "" or len(apellido) > 30:
        return "El apellido es obligatorio y admite hasta 30 caracteres."
    if len(correo) > 50 or not re.fullmatch(r"[^\s@]+@[^\s@]+\.[^\s@]+", correo):
        return "Ingresá un correo válido de hasta 50 caracteres."
    if not re.fullmatch(r"[A-Za-z0-9_]{3,30}", usuario):
        return "El usuario debe tener de 3 a 30 letras, números o guiones bajos."
    if len(contrasenia) < 6 or len(contrasenia) > 128:
        return "La contraseña debe tener entre 6 y 128 caracteres."
    if contrasenia != repetir:
        return "Las contraseñas no coinciden."
    return ""


def validar_receta(formulario):
    nombre = formulario.get("nombre", "").strip()
    descripcion = formulario.get("descripcion", "").strip()
    ingredientes = formulario.get("ingredientes", "").strip()
    preparacion = formulario.get("preparacion", "").strip()
    tiempo = formulario.get("tiempo", "")
    porciones = formulario.get("porciones", "")
    categoria = formulario.get("id_categoria", "")
    dificultad = formulario.get("dificultad", "")

    if nombre == "" or len(nombre) > 80:
        return "El nombre de la receta debe tener entre 1 y 80 caracteres."
    if descripcion == "" or ingredientes == "" or preparacion == "":
        return "Completá la descripción, los ingredientes y la preparación."
    if len(descripcion) > 3000 or len(ingredientes) > 5000 or len(preparacion) > 10000:
        return "Alguno de los textos es demasiado largo."
    if not re.fullmatch(r"[0-9]{1,4}", tiempo) or not 1 <= int(tiempo) <= 1440:
        return "El tiempo debe ser un número entero entre 1 y 1440 minutos."
    if not re.fullmatch(r"[0-9]{1,3}", porciones) or not 1 <= int(porciones) <= 100:
        return "Las porciones deben ser un número entero entre 1 y 100."
    if not re.fullmatch(r"[0-9]{1,10}", categoria) or not 1 <= int(categoria) <= 2147483647:
        return "Elegí una categoría válida."
    if dificultad not in ["facil", "media", "dificil"]:
        return "Elegí una dificultad válida."
    return ""

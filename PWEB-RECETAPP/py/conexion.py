import mysql.connector


# Estos son los únicos datos que hay que adaptar a la instalación de XAMPP.
def conectar_base():
    return mysql.connector.connect(
        host="localhost",
        port=3306,
        user="root",
        password="",
        database="recetapp",
        charset="utf8mb4"
    )


# Un SELECT que puede devolver varias filas.
def consultar_todos(sql, datos=()):
    conexion = conectar_base()
    cursor = conexion.cursor(dictionary=True, buffered=True)

    try:
        cursor.execute(sql, datos)
        return cursor.fetchall()
    finally:
        cursor.close()
        conexion.close()


# Un SELECT del que necesitamos una sola fila, o None si no existe.
def consultar_uno(sql, datos=()):
    conexion = conectar_base()
    cursor = conexion.cursor(dictionary=True, buffered=True)

    try:
        cursor.execute(sql, datos)
        return cursor.fetchone()
    finally:
        cursor.close()
        conexion.close()


# Se usa para INSERT. También permite ejecutar UPDATE y DELETE.
def guardar(sql, datos=()):
    conexion = conectar_base()
    cursor = conexion.cursor()

    try:
        cursor.execute(sql, datos)
        conexion.commit()
        return cursor.lastrowid
    except mysql.connector.Error:
        conexion.rollback()
        raise
    finally:
        cursor.close()
        conexion.close()

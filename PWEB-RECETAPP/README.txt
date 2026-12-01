RECETAPP - ENTREGA FINAL: FLASK, MYSQL Y AJAX

ANTES DE REEMPLAZAR ARCHIVOS

1. Conservá una copia de tu carpeta actual y de tu base de datos.
2. Esta versión parte de la última carpeta enviada en esta conversación.
3. Copiá los cambios a tu proyecto sin borrar tus fotos de imagenes.
   El ZIP recuperado solo contenía el logo. Tus pasta.jpg, ensalada.jpg y
   torta.jpg pueden seguir en la misma carpeta.

ALCANCE REAL

- Registro y login con comprobaciones en JavaScript y en Python.
- Contraseñas guardadas como hash.
- Sesión, perfil privado y cierre de sesión por POST.
- Carga de recetas e imágenes.
- Inicio y búsqueda por nombre/categoría mediante GET y SQL.
- Página pública de cada receta.
- Comentarios guardados por AJAX con fetch, sin recargar la página.
- Tratamiento básico de errores de formularios, conexión y archivos grandes.

Las recetas se publican directamente como disponible. Se mantiene el alcance
simple acordado: no se volvió a conectar el panel administrativo ni favoritos.
Los HTML y JS anteriores de admin/favoritos/perfil-publico se conservaron para
no perder el trabajo, pero no se enlazan ni tienen rutas en esta versión.
El recorrido funcional es: Inicio, Registro, Login, Mi perfil, Cargar receta,
Ver receta, Comentar y Cerrar sesión.

ESTRUCTURA

- HTML: carpeta principal.
- CSS: css (general.css es común; cada pantalla conserva su archivo).
- JavaScript: js.
- Imágenes: imagenes.
- Python: py/app.py, py/conexion.py y py/validaciones.py.
- SQL: base_datos.sql.
- Guía de estudio: GUIA_DEFENSA.md y GUIA_DEFENSA.pdf.
- Lista para practicar: PRUEBAS_MANUALES.md.

No hay carpetas templates ni static, ni paquetes de frontend ni frameworks JS.
Flask usa template_folder para leer los HTML desde la raíz.

BASE DE DATOS

Si ya tenés recetapp con las cinco tablas de la entrega anterior, NO borres ni
vuelvas a importar la base: esta actualización no cambia su estructura.

Solo para una instalación nueva:
1. Abrí XAMPP e iniciá MySQL. Para phpMyAdmin, iniciá también Apache.
2. Entrá a http://localhost/phpmyadmin.
3. Desde el inicio de phpMyAdmin, importá base_datos.sql una sola vez.
   El archivo usa CREATE DATABASE / CREATE TABLE normales, sin IF NOT EXISTS.
   También usa INSERT normal, sin IGNORE.

Si tu contraseña todavía usa VARCHAR(30), ampliá la columna sin borrar datos:

ALTER TABLE usuario MODIFY contrasenia VARCHAR(255) NOT NULL;

Las contraseñas guardadas manualmente en texto plano no funcionan con este
login: para las pruebas, registrá las cuentas desde el formulario.

EJECUTAR EN VS CODE / WINDOWS

1. Abrí la carpeta que contiene index.html, requirements.txt y py.
2. En la terminal ejecutá:

   python -m pip install -r requirements.txt
   python py/app.py

3. Abrí siempre:

   http://127.0.0.1:5000

No abras los HTML con doble clic ni con Live Server: necesitan pasar por Flask.
Para detenerlo, presioná Ctrl+C en la terminal.

Si Python no encuentra el archivo, comprobá tu ubicación con dir. Puede que
primero tengas que ejecutar cd recetapp-entrega-base-datos.

CONEXIÓN

Los datos de MySQL están al principio de py/conexion.py:

host="localhost", port=3306, user="root", password="", database="recetapp"

Si usás otro puerto o contraseña, cambialos allí. Es el único archivo que
necesita conocer las credenciales de MySQL.

SESIONES EN LA DEMOSTRACIÓN

La clave secreta se genera al iniciar el servidor. Si reiniciás Python o el
modo debug reinicia por un cambio de código, las sesiones anteriores dejan
de ser válidas. Volvé a iniciar sesión.

Opcionalmente podés usar una clave estable y privada. En PowerShell, antes
de ejecutar Python:

$env:RECETAPP_CLAVE = "escribi-aqui-una-clave-larga-aleatoria-y-privada"

No publiques esa clave. Es una clave de Flask, no la contraseña de MySQL.
Mantené el mismo host al navegar: localhost y 127.0.0.1 no comparten cookies.
Dos pestañas normales del mismo navegador suelen compartir la sesión.
Una ventana de incógnito no comparte las cookies del perfil normal.

IMÁGENES

Las subidas aceptan extensión JPG, JPEG, PNG y WEBP. El formulario completo
no puede superar 5 MB. El servidor crea un nombre aleatorio para no pisar
otra imagen con el mismo nombre. Sin foto se utiliza el logo.
El archivo se guarda en imagenes; MySQL guarda solo el nombre del archivo.
La comprobación de imagen es por extensión, no una inspección de su contenido.

LÍMITES INTENCIONALES

Esta es una aplicación local de práctica, no una tienda o servicio listo para
publicar. No incluye recuperar contraseña, verificación por correo, límites de
intentos, moderación, notificaciones ni administración de roles en la web.
No se utiliza localStorage para simular la base o la sesión.
debug=True se usa solo en tu computadora. No lo publiques de esa manera.

LEER PARA DEFENDER

Primero leé el recorrido y las sesiones de GUIA_DEFENSA. Después estudiá los
tres Python, los cuatro JS activos y la tabla de rutas. Practicá la lista de
PRUEBAS_MANUALES antes del examen. Los scripts JS activos son registro.js,
login.js, publicar-receta.js y receta.js. La búsqueda ahora se hace en el
servidor por GET: inicio.js no se carga en las pantallas de esta versión.

VERIFICACIÓN REALIZADA

Se revisaron la sintaxis de Python/JS y las plantillas Jinja; se probaron las
rutas de Flask con una base temporal de pruebas y el comportamiento del JS.
También se revisaron en navegador el inicio, la búsqueda, el detalle público,
los errores de registro y la protección del perfil sin sesión.
La base temporal de QA utiliza un adaptador SQLite: no se incluye en el proyecto
ni reemplaza MySQL. Queda verificar la conexión real en tu instalación de XAMPP
con los pasos de PRUEBAS_MANUALES.md. No se accedió a tu computadora o tu base.

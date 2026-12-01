# Recetapp: guía de defensa final

## 1. Qué cambió y qué vas a presentar

La página sigue siendo HTML, CSS y JavaScript sencillos. La novedad de esta
etapa es que Flask recibe las peticiones, consulta MySQL y genera las páginas
con datos reales. Una interacción utiliza AJAX: publicar un comentario sin
recargar todo el documento.

El recorrido funcional es Inicio, Registro, Login, Mi perfil, Cargar receta,
Detalle de receta, Comentarios y Cerrar sesión. El administrador y los favoritos
no se reconectaron: se mantiene el alcance de la versión simplificada anterior.
Sus archivos viejos se conservan, pero no se enlazan en la navegación activa.
La base conserva las cinco tablas del modelo completo.

No se agregaron React, componentes, ORM, clases de modelos, autenticación externa
ni herramientas de compilación. Los HTML siguen en la raíz, el CSS en `css`, el
JavaScript en `js`, las imágenes en `imagenes` y Python en `py`.

### Cómo se cubre la captura de la cátedra

| Tema | Dónde lo podés demostrar |
| --- | --- |
| Python, variables y condiciones | Datos de formularios y comprobaciones de login |
| Funciones y módulos | `app.py`, `conexion.py` y `validaciones.py` |
| Listas y diccionarios | Resultados de recetas y usuario con campos nombrados |
| Ciclos | `for` de Python que arma listas y `for` de Jinja que dibuja los resultados |
| GET y POST | Búsqueda por URL frente a registro, login y publicación |
| HTML dinámico | Los valores y repeticiones se completan con Jinja |
| Conexión y consultas | SELECT e INSERT parametrizados sobre MySQL |
| Tratamiento de errores | Validaciones, error de base, receta inexistente y archivo grande |
| AJAX y callbacks | `fetch`, `.then`, `.catch` y `.finally` de `receta.js` |
| Comunicación en ambos sentidos | FormData que sale del navegador y JSON que vuelve de Flask |

El nombre histórico AJAX incluye XML, pero no exige usar XML. En este proyecto
el formulario se envía como FormData y la respuesta se devuelve como JSON.

### Presentación oral de apertura

"Recetapp permite crear una cuenta, iniciar sesión, cargar recetas y comentar.
Utilizamos Flask como intermediario entre el navegador y MySQL. Los formularios
principales usan GET y POST tradicionales. Los comentarios se guardan con AJAX,
por lo que se actualiza solo esa sección. La identidad del usuario se mantiene
mediante la sesión de Flask, que en esta implementación usa una cookie firmada."

## 2. Qué hace cada tecnología y qué no hace

HTML define los elementos: enlaces, formularios, campos y botones. CSS define
su aspecto y la adaptación a pantallas pequeñas. JavaScript responde a eventos
del navegador, valida campos y envía el comentario con fetch.

Python se ejecuta en el servidor. Flask relaciona direcciones con funciones,
recibe los datos y construye las respuestas. MySQL guarda permanentemente las
cuentas, recetas y comentarios.

El navegador no ejecuta nuestro Python ni se conecta directamente a MySQL. No
necesita conocer el usuario ni la contraseña de la base. Cuando recibe una
página, ya recibe el HTML generado, no las instrucciones Jinja originales.

No confundas estas dos acciones: modificar el DOM cambia lo que ves en esa
pestaña; ejecutar un INSERT y confirmar con commit modifica la base. El
comentario hace ambas cosas: primero el servidor lo guarda y, tras recibir la
confirmación, JavaScript lo agrega a la pantalla.

## 3. Recorrido completo: qué ocurre en cada clic

### A. Entrar al inicio

1. Escribís `http://127.0.0.1:5000` en el navegador.
2. El navegador envía un GET a `/`.
3. Flask ejecuta `inicio()` de `app.py`.
4. Se consultan las categorías y las recetas disponibles.
5. `render_template` abre `index.html` y recibe esas listas como variables.
6. Jinja repite la tarjeta de cada receta y coloca los valores correspondientes.
7. El navegador recibe el HTML y solicita por separado CSS e imágenes.

La ruta `/index.html` ejecuta la misma función que `/`. No son dos páginas
distintas ni se producen dos consultas por tener dos decoradores.

### B. Hacer clic en Registrarse

El enlace tiene `href="registrarse.html"`. Navegar por un enlace hace un GET.
Flask ejecuta `registrarse()`, pero todavía no hace ningún INSERT: devuelve el
formulario porque `request.method` es GET.

El formulario contiene un campo oculto `token`. Se generó para esa sesión y se
usará al enviar el POST. No es la contraseña ni el identificador del usuario.

### C. Enviar el registro

1. El botón `type="submit"` dispara el evento submit del formulario.
2. `registro.js` ejecuta `preventDefault()` para detener el envío automático.
3. Limpia mensajes y bordes rojos de un intento anterior.
4. Comprueba nombre, apellido, correo, usuario y contraseñas.
5. Si hay errores, los muestra y permanece en el formulario, sin POST.
6. Si está correcto, `formularioRegistro.submit()` envía el formulario a Flask.
7. El navegador realiza un POST a `/registrarse.html`.
8. Flask comprueba el token y vuelve a validar los campos en Python.
9. Un SELECT busca si el correo o el usuario ya están registrados.
10. Si hay duplicado, vuelve a mostrar el formulario con un aviso.
11. Si no hay duplicado, transforma la contraseña con un hash y hace el INSERT.
12. `commit()` confirma la inserción.
13. `flash()` prepara un mensaje y `redirect()` devuelve una redirección 302.
14. El navegador sigue esa redirección haciendo un GET al login.

Registrarse no inicia sesión automáticamente. La cuenta existe en MySQL, pero
la identidad autenticada se establece al completar correctamente el login.
Los campos no sensibles se conservan si hay un error; las contraseñas se vuelven
a escribir para no dejarlas incluidas en el HTML de la respuesta.

El atributo `name` es el nombre con el que viaja cada dato. `id` sirve para
relacionarlo con un label y encontrarlo desde JavaScript. No son intercambiables.
Un campo sin `name` no se envía como dato del formulario.

`novalidate` desactiva los avisos automáticos de validación del navegador para
mostrar nuestros mensajes en español. No desactiva las comprobaciones de Python.

### D. Iniciar sesión

1. GET a `/iniciar-sesion.html` muestra el formulario.
2. JavaScript valida los datos y, si son correctos, permite enviar el POST.
3. Python busca la cuenta por correo mediante un SELECT con parámetros.
4. Si no existe o la contraseña no coincide, muestra un mensaje genérico.
5. Si existe pero está inactiva, tampoco permite entrar.
6. Si todo está bien, `session.clear()` descarta la sesión anterior.
7. Se guardan `usuario_id` y `usuario` en la nueva sesión.
8. Flask prepara la cookie de sesión en la respuesta y devuelve una redirección.
9. El navegador guarda la cookie y solicita `/perfil.html` por GET, enviándola.
10. Flask verifica la sesión y consulta el perfil de ese usuario.

La contraseña no se guarda dentro de la sesión. Tampoco se transmite en la URL.
POST no cifra por sí mismo: en una aplicación publicada el cifrado del tránsito
depende de HTTPS. Aquí usamos HTTP solo para la práctica local.

### E. Ver Mi perfil

La ruta consulta `usuario_actual()`. Esta función busca el identificador de la
sesión y comprueba en la base que la cuenta todavía exista y esté activa.
Después se consultan las recetas cuyo `id_usuario` es el de esa cuenta.

No se usa un campo enviado por el navegador para decidir de quién es el perfil.
Si agregás `?id=999` a `/perfil.html`, no cambiás de persona: esa ruta no utiliza
ese parámetro. Siempre toma el usuario autenticado de la sesión.

Si no existe una sesión autenticada, Flask redirige al login. Ocultar el enlace
de Mi perfil no sería suficiente: la comprobación importante está en el servidor.

### F. Abrir Cargar receta

El enlace realiza un GET a `/publicar-receta.html`. Flask verifica la sesión y
trae las categorías desde MySQL. Jinja genera las opciones del select.

Cada opción muestra un nombre, pero su `value` contiene el id de la categoría.
Por eso el formulario envía un identificador, no un texto como "Pastas".

### G. Publicar una receta

1. JavaScript verifica campos vacíos, tiempo y porciones enteras positivas.
2. Envía un POST al mismo endpoint del formulario.
3. El formulario usa `multipart/form-data` porque puede incluir un archivo.
4. Python comprueba la sesión, el token y todos los datos, incluso sin JavaScript.
5. Verifica mediante un SELECT que la categoría exista.
6. Toma el autor de la sesión; no confía en un `id_usuario` oculto del formulario.
7. Si hay imagen, comprueba la extensión y genera un nombre aleatorio.
8. Guarda el archivo en `imagenes` y solo su nombre en la columna `imagen`.
9. Inserta la receta, que en este alcance queda directamente disponible.
10. `guardar()` confirma el INSERT y devuelve el identificador generado.
11. Se redirige a `/receta.html?id=N`, donde N es el id real de la nueva receta.

El límite de 5 MB se aplica al formulario completo. Sin imagen se utiliza el
logo. El nombre aleatorio evita pisar otro archivo llamado, por ejemplo,
`pasta.jpg`. `secure_filename` limpia el nombre recibido antes de revisar su
extensión. Esto no es un antivirus ni una validación del contenido real de la foto.

Si el formulario vuelve con un error, el navegador no permite rellenar el campo
de archivo automáticamente: hay que seleccionar la imagen otra vez.

### H. Abrir una receta

`receta.html?id=1` lleva un parámetro de consulta. Python lo lee con
`request.args.get("id", type=int)` y consulta esa receta junto con su categoría
y autor. También trae sus comentarios relacionados con los autores.

Si el id no es válido o la receta no existe o no está disponible, se muestra
un aviso con código 404. Si existe, la página es pública: se puede leer sin login.
Para comentar sí se exige una cuenta autenticada.

El `id=1` identifica contenido público. No demuestra identidad ni concede una
sesión. Esta es la diferencia con el perfil privado, que se resuelve por la cookie.

### I. Buscar y filtrar

El buscador utiliza un formulario GET. El navegador arma una URL parecida a:

```text
/index.html?buscar=pasta&categoria=1
```

Flask recibe ambos parámetros, agrega condiciones al SELECT y vuelve a generar
el inicio. Se usan `LIKE` para el nombre y una comparación para la categoría.
Ambas condiciones deben cumplirse si se eligen las dos.

El selector está más abajo que el buscador, pero su atributo
`form="formulario-busqueda"` lo asocia al mismo formulario. Tanto Buscar como
Aplicar filtro envían nombre y categoría. Limpiar búsqueda vuelve a la URL sin
parámetros. Esta interacción recarga la página: no es el ejemplo AJAX.

### J. Publicar un comentario

1. El submit llama al manejador de `receta.js`.
2. `preventDefault()` evita la navegación normal del formulario.
3. Se rechaza un comentario vacío o de más de 1000 caracteres.
4. `FormData` reúne contenido, id de receta y token.
5. El botón se desactiva y muestra "Enviando..." para no duplicar clics.
6. `fetch()` realiza un POST a `/api/comentarios` en segundo plano.
7. Flask vuelve a comprobar token, sesión, contenido y existencia de la receta.
8. El autor se toma de la sesión, nunca de un nombre escrito por el visitante.
9. MySQL inserta el comentario y confirma el cambio.
10. Flask devuelve un JSON con el autor, contenido y fecha y un estado 201.
11. JavaScript interpreta ese JSON y crea la tarjeta del comentario.
12. Limpia el textarea y muestra el mensaje de éxito sin recargar la página.
13. `finally()` vuelve a habilitar el botón, tanto si hubo éxito como si no.

Si recargás después, el comentario aparece otra vez porque Jinja lo lee de
MySQL. No depende de que la tarjeta creada con JavaScript siga en memoria.
Los demás navegadores no reciben actualizaciones automáticas: lo verán al
recargar. AJAX no implica que hayamos implementado un chat en tiempo real.

### K. Cerrar sesión

El botón envía un POST a `/cerrar-sesion`, incluyendo el token. Flask ejecuta
`session.clear()` y redirige al inicio. En la respuesta se actualiza o elimina
la cookie de sesión correspondiente.

No se borra la cuenta de MySQL ni sus recetas. Solo desaparece la identidad
autenticada de ese navegador. La próxima petición a un perfil protegido vuelve
al login. El GET de ese endpoint no cierra sesión: el servidor responde 405.

Se usa POST porque esta acción cambia el estado de la sesión. Un enlace común
hace GET y por eso no se utiliza para ejecutar ese cambio.

## 4. La pregunta de incógnito, explicada bien

### Respuesta corta para el profesor

"Copiar la URL no copia la sesión. Cuando inicio sesión, Flask envía una cookie
firmada que el navegador guarda y devuelve en las peticiones siguientes. La
ventana de incógnito tiene sus propias cookies y no comparte la sesión del
perfil normal. Por eso, al pedir el perfil, el servidor no encuentra un usuario
autenticado y lo redirige al login. La cuenta sigue existiendo en la base."

### Lo que realmente pasa en nuestra implementación

HTTP no asocia automáticamente una petición con la anterior. El hecho de que
un usuario haya enviado un login correcto no hace que todos los clientes que
conozcan la URL queden autenticados.

Flask ofrece `session` como un objeto parecido a un diccionario:

```python
session["usuario_id"] = usuario["id"]
session["usuario"] = usuario["usuario"]
```

Con la configuración predeterminada utilizada aquí, esos pocos datos se
serializan en una cookie del navegador y se firman con la clave secreta. No
creamos una tabla de sesiones ni usamos Flask-Session. No es correcto decir
que esta versión guarda necesariamente toda la sesión en memoria del servidor.

El navegador envía esa cookie en la cabecera `Cookie`. Flask verifica su firma
antes de aceptar su contenido. La firma permite detectar modificaciones: no
equivale a cifrar los datos. Por eso no se coloca la contraseña dentro de ella.

La cookie suele llamarse `session`. Puede existir incluso antes de iniciar
sesión porque también guardamos un token y mensajes flash. Tener cualquier
cookie `session` no equivale a estar autenticado: debe contener una identidad
válida y, en las páginas privadas, se vuelve a comprobar la cuenta en MySQL.

### Casos que pueden repreguntarte

- Otra pestaña normal del mismo perfil y host suele compartir la cookie y la cuenta.
- Incógnito no comparte las cookies con las ventanas normales.
- Varias pestañas del mismo contexto de incógnito pueden compartir entre sí la sesión privada.
- Otro navegador o dispositivo tiene sus propias cookies y debe iniciar sesión.
- Si borrás la cookie, perdés el login de ese navegador, pero no tu cuenta de MySQL.
- Si la cuenta se desactiva, las rutas protegidas la comprueban y dejan de aceptarla.
- `localhost` y `127.0.0.1` son hosts distintos para las cookies: usá siempre el mismo.
- Cerrar una pestaña no equivale a cerrar sesión. Algunos navegadores restauran sesiones al abrirse.

La clave secreta se genera al arrancar si no definiste `RECETAPP_CLAVE`.
Reiniciar el servidor o guardar Python con debug puede cambiarla. Entonces
las cookies firmadas antes dejan de servir y hay que iniciar sesión de nuevo.
Eso no elimina usuarios ni comentarios. Una variable de entorno privada permite
conservar una clave estable si se necesita durante la demostración.

`HttpOnly` evita que el JavaScript de la página lea directamente esta cookie;
no impide que el navegador la envíe al servidor. `SameSite=Lax` limita su envío
en determinadas peticiones entre sitios. La validación del token agrega otra
protección para los formularios POST.

No se implementó revocación central de todas las cookies: cerrar sesión afecta
al contexto que hizo el logout, no a todos los dispositivos del usuario.

### Demostración sin memorizar teoría

Iniciá sesión en normal, abrí Mi perfil y copiá su URL en incógnito. Mostrá la
redirección al login. Después copiá una URL de receta: se puede leer porque es
pública. Finalmente iniciá otra cuenta en incógnito: `/perfil.html` muestra a
esa segunda cuenta. La URL es la misma; lo que cambia es la cookie enviada.

## 5. GET, POST y redirección

GET se usa para pedir información y en este proyecto no inserta ni elimina
registros. Los filtros de búsqueda viajan en la URL. POST envía datos en el
cuerpo de la petición y se usa para registrar, autenticar, publicar y comentar.

`request.args` lee parámetros de la URL. `request.form` lee campos de un
formulario POST. `request.files` contiene los archivos del formulario multipart.
El método HTTP y el formato de la respuesta son cuestiones distintas: un POST
puede devolver HTML, una redirección o JSON.

`render_template("perfil.html", usuario=usuario)` produce el contenido HTML
de una respuesta. No ordena al navegador navegar a otra dirección.

`redirect("/perfil.html")` produce una respuesta de redirección. El navegador
hace una segunda petición GET a esa dirección. No es Python ejecutando
directamente la función perfil, ni el login devolviendo su HTML por accidente.

Después de insertar un usuario o una receta hacemos POST, redirección y GET.
Así, al recargar la página de destino, se repite un GET y no el INSERT anterior.
El comentario usa otra estrategia: POST AJAX y respuesta JSON; no navega.

| Dirección | Método | Para qué sirve / resultado |
| --- | --- | --- |
| `/` y `/index.html` | GET | Inicio con recetas y filtros |
| `/registrarse.html` | GET | Mostrar formulario de registro |
| `/registrarse.html` | POST | Validar, insertar y redirigir al login |
| `/iniciar-sesion.html` | GET | Mostrar formulario de login |
| `/iniciar-sesion.html` | POST | Verificar cuenta, crear sesión y redirigir al perfil |
| `/perfil.html` | GET | Perfil privado del usuario de la sesión |
| `/publicar-receta.html` | GET | Formulario privado con categorías |
| `/publicar-receta.html` | POST | Guardar y redirigir al detalle |
| `/receta.html?id=N` | GET | Detalle público y comentarios de esa receta |
| `/api/comentarios` | POST | Guardar comentario y devolver JSON |
| `/cerrar-sesion` | POST | Vaciar sesión y redirigir al inicio |
| `/css`, `/js`, `/imagenes` | GET | Servir archivos de esas carpetas |

Los códigos que conviene reconocer son 200 (respuesta normal), 201 (creado),
302 (redirección), 400 (dato inválido), 401 (sin autenticación), 403 (token no
válido), 404 (no encontrado), 405 (método no permitido), 413 (demasiado grande)
y 503 (no se pudo completar la operación de base). No tenés que inventar un
significado diferente para cada pantalla.

## 6. AJAX y JavaScript, sin saltos

### Qué significa AJAX en esta página

Es realizar una petición desde JavaScript y usar su respuesta para actualizar
una parte de la página. El usuario permanece en el mismo documento. El código
no queda detenido esperando la respuesta para poder atender otros eventos.

Un envío normal de formulario navega a la respuesta. Un envío con fetch es una
petición en segundo plano: el script decide qué hacer con lo recibido. No hace
falta implementar peticiones XHR bloqueantes para demostrar esta diferencia.

### El evento submit

```javascript
formularioComentario.addEventListener("submit", function(evento) {
    evento.preventDefault();
});
```

`addEventListener` registra una función que se ejecutará cuando ocurra submit.
La función es un callback: se la entregamos al navegador para que la llame al
ocurrir el evento. No se ejecuta solamente por haberla escrito.

`preventDefault` cancela el comportamiento automático del formulario. Por sí
solo no valida ni envía nada. El resto del código decide qué hacer.

### Qué contiene FormData

```javascript
var datosFormulario = new FormData(formularioComentario);
```

Reúne los campos que tienen name: `contenido`, `id_receta` y `token`. No incluye
un `id_usuario` porque el servidor obtiene al autor de la sesión.

### Qué hace fetch

```javascript
fetch(formularioComentario.action, {
    method: "POST",
    body: datosFormulario
})
```

`action` contiene la dirección a la que se envía el formulario. `method` indica
POST y `body` contiene los datos. No establecemos Content-Type manualmente al
usar FormData: el navegador coloca el encabezado multipart con su separador.

La petición es al mismo origen de la página. fetch incluye por defecto las
cookies de ese origen, por lo que Flask puede reconocer la sesión. No se envía
otra vez la contraseña ni hace falta agregarla al formulario de comentarios.

### Qué es una promesa y qué hacen los then

fetch devuelve una promesa: representa un resultado que llegará más adelante.
Con `.then(function(...) { ... })` indicamos qué hacer cuando ese paso termine.

El primer then recibe la respuesta HTTP y ejecuta `respuesta.json()`. Ese
método interpreta el cuerpo JSON y también trabaja de forma asíncrona. El
`return` permite que el siguiente then espere y reciba el objeto ya interpretado.

El segundo then recibe algo de esta forma:

```json
{
  "ok": true,
  "comentario": {
    "autor": "Noel Marrero",
    "contenido": "Muy buena receta",
    "fecha": "01/12/2026 15:30"
  }
}
```

Si `ok` es true, llama a agregarComentario. Si es false, muestra `mensaje`.
El servidor incluye ese booleano también en los errores previstos.

No digas que fetch entra automáticamente en catch por un código 400 o 404.
Normalmente esos códigos igualmente producen una respuesta. Nuestra página
interpreta el JSON y comprueba `datos.ok`. catch atiende fallos de red, un JSON
que no se pueda interpretar u otro error ocurrido en la cadena.

finally vuelve a habilitar el botón haya habido éxito o error. No publica por
segunda vez el comentario. Si se perdió la respuesta de red, el servidor podría
haberlo guardado: por eso el aviso recomienda recargar antes de reintentar.

### Qué hace agregarComentario

Crea un article, un h3, un p y un small con `createElement`. Usa `textContent`
para colocar autor, comentario y fecha. Los agrega con appendChild y coloca
la tarjeta al principio de la lista con insertBefore.

No utiliza innerHTML para insertar el comentario del usuario. Si alguien
escribe etiquetas, se muestran como texto y no como instrucciones HTML.
La clase oculto es `display: none`: se usa para esconder el aviso "Todavía no
hay comentarios" cuando llega el primero.

### Los demás JS activos

`registro.js` valida el registro y permite mostrar contraseñas cambiando el
type del input. `login.js` hace lo equivalente para login. `publicar-receta.js`
comprueba los campos de la receta. Esos tres envían formularios normales con
`.submit()` si todo está correcto: no usan AJAX.

El método `formulario.submit()` envía directamente y no dispara otra vez el
evento submit. Por eso la validación no entra en un bucle al llamarlo desde
nuestro manejador del evento.

`textContent = ""` limpia un mensaje previo. `classList.remove("campo-error")`
quita el borde rojo anterior. Luego los if colocan errores nuevos si corresponde.
La clase campo-error y los colores de mensajes están en `css/general.css`.
No significa que JavaScript esté escribiendo o borrando la hoja de estilos.

## 7. Los tres archivos Python

### py/conexion.py: abrir, consultar y guardar

`conectar_base()` contiene host, puerto, usuario, contraseña y nombre de base.
`mysql.connector.connect` abre una conexión con MySQL; no crea automáticamente
la base ni sus tablas. XAMPP debe tener MySQL funcionando.

`consultar_todos(sql, datos)` abre conexión, crea cursor, ejecuta y devuelve
`fetchall()`. El resultado es una lista: puede contener cero o muchas filas.
`consultar_uno(sql, datos)` usa `fetchone()` y devuelve una fila o None.

Los cursores de lectura usan dictionary=True. Permite acceder a los campos
con nombres como `usuario["nombre"]`, en lugar de recordar posiciones numéricas.
buffered=True recoge el resultado de la consulta en el cliente para que el
cierre del cursor no deje filas pendientes al usar fetchone.

`guardar(sql, datos)` ejecuta una modificación. Confirma con commit y devuelve
lastrowid, el identificador generado por un INSERT. Si hay un error de MySQL,
hace rollback y vuelve a comunicar el error con raise. El manejador de app.py
decide qué respuesta mostrar.

En estas funciones, finally cierra cursor y conexión incluso si se hizo return
o hubo una excepción. No se mantienen conexiones abiertas para cada usuario ni
se confunden las conexiones a la base con las sesiones del navegador.

Los argumentos `datos=()` son un valor predeterminado: si no hay parámetros,
se utiliza una tupla vacía. Para un parámetro, `(mail,)` lleva una coma porque
Python debe reconocer que es una tupla de un elemento.

### Parámetros SQL

```python
consultar_uno("SELECT * FROM usuario WHERE mail = %s", (mail,))
```

La consulta y los valores se envían separados al conector. `%s` no es una
concatenación que tengamos que reemplazar manualmente. Tampoco va entre comillas
dentro del SQL. Esto evita que un texto ingresado se interprete como parte de
la instrucción SQL.

En la búsqueda se concatenan solo partes fijas de la consulta, como
`AND receta.nombre LIKE %s`. Lo que escribió la persona va en la lista datos,
no pegado al SQL. Los `%` agregados al valor son comodines de LIKE; no son los
marcadores `%s` de parámetros.

### py/validaciones.py: reglas del servidor

Son funciones comunes de Python. Reciben el formulario y devuelven un mensaje
de error o `""` si está correcto. No generan HTML ni consultan la base.

`validar_registro` comprueba campos obligatorios, longitudes, patrón de correo,
usuario permitido, contraseña de 6 a 128 caracteres y coincidencia al repetirla.
`validar_receta` comprueba textos, tiempo, porciones, categoría y dificultad.

`get("campo", "")` permite recibir un campo que falta sin provocar un KeyError.
`strip()` quita espacios de los extremos. `len()` obtiene la longitud.
`re.fullmatch` comprueba que toda la cadena coincida con una expresión regular.

Por ejemplo, `[0-9]{1,4}` acepta entre uno y cuatro dígitos. Después se convierte
el texto a int para comprobar el rango. Se utiliza or con cortocircuito: si el
patrón no coincide, no se intenta convertir un valor como "hola" a número.

JavaScript mejora la experiencia, pero el usuario puede desactivarlo o enviar
una petición manual. Por eso las reglas decisivas se repiten en el servidor.
La base también tiene restricciones como UNIQUE y claves foráneas.

### py/app.py: rutas y respuestas

`os.path.abspath(__file__)` obtiene la ruta de app.py. Dos dirname suben desde
`py/app.py` hasta la carpeta principal. Flask usa esa ruta como template_folder,
por eso no hace falta una carpeta física templates.

`static_folder=None` desactiva la carpeta estática predeterminada. Las tres rutas
de CSS, JS e imágenes usan send_from_directory para servir solo esos directorios.
No hay una ruta genérica que permita descargar py/conexion.py o el archivo SQL.

`@app.route` registra qué función atiende una dirección y qué métodos acepta.
No ejecuta todas las funciones al iniciar la aplicación: cada una se llama
cuando llega su petición.

`revisar_formularios()` corre antes de las rutas. Genera el token si falta y
compara el de los POST. `configurar_respuesta()` corre después y agrega
no-store a los HTML y respuestas de API para evitar guardarlas en caché.
Nosniff evita que el navegador adivine un tipo de contenido distinto al enviado.

`usuario_actual()` obtiene el usuario de la sesión y comprueba su estado.
El resto de las funciones son las rutas del recorrido explicadas en la sección 3.
Los if eligen errores o éxito; los return terminan la función y entregan una
respuesta. None significa ausencia de un resultado, no la cadena de texto "None".

En ver_receta hay dos ciclos for de Python. splitlines separa el texto por
saltos de línea; cada for recorre esas líneas y append agrega a una lista las
que no están vacías. Se construyen ingredientes y pasos y se envían al HTML.
Es un ejemplo directo de lista vacía, ciclo, condición y agregado de elementos.

Los decoradores errorhandler registran respuestas ante errores conocidos.
No esconden que MySQL falló: muestran un aviso entendible y dejan el detalle
técnico en la terminal, sin enviar credenciales al visitante.

Las últimas líneas arrancan Flask cuando ejecutás directamente el archivo:

```python
if __name__ == "__main__":
    app.run(debug=True)
```

debug sirve para desarrollar y recargar cambios. No se debe publicar este
servidor ni su depurador como si fueran una instalación de producción.

## 8. HTML dinámico con Jinja

```html
{% for receta in recetas %}
    <h3>{{ receta.nombre }}</h3>
{% endfor %}
```

La variable recetas llega desde Python. El for repite el bloque por cada fila.
Las llaves dobles muestran un valor; las instrucciones entre `{% %}` controlan
repeticiones o condiciones. No son JavaScript.

En nuestros HTML, `if session.get('usuario_id')` decide qué enlaces dibujar.
La autorización real se comprueba además en la ruta privada de Python.

Python separa ingredientes y preparación en listas con splitlines y sus for.
Jinja recorre esas listas para mostrar un li por ingrediente o por paso. Los
campos se guardan como texto, no como una tabla adicional de ingredientes.

Filtros como `|capitalize` cambian la presentación. Una expresión como
`receta.imagen or 'logo-recetapp.png'` utiliza el logo si no hay nombre de foto.
Jinja escapa los textos automáticamente en estas plantillas HTML; no agregamos
el filtro safe a publicaciones o comentarios.

En Ver código fuente del navegador se ve el HTML resultante. En VS Code se ve
la plantilla con sus for e if. Esto demuestra que el servidor construye la página.

## 9. Sesión, contraseña y token: no son lo mismo

| Concepto | Qué representa |
| --- | --- |
| Contraseña | Dato secreto que se verifica para permitir el login |
| Hash | Representación no reversible guardada en MySQL para comparar contraseñas |
| Cookie de sesión | Datos de sesión firmados que el navegador envía en peticiones posteriores |
| Clave secreta | Secreto del servidor para firmar y verificar la cookie de Flask |
| Token de formulario | Valor aleatorio de esa sesión que se comprueba en cada POST |

generate_password_hash usa una función de hash de contraseñas con sal. La sal
hace que dos cuentas con la misma contraseña no tengan necesariamente el mismo
valor guardado. check_password_hash compara lo ingresado con ese formato; no
descifra ni recupera la contraseña original. VARCHAR(255) deja espacio al hash.

El token evita aceptar un formulario POST que no corresponda a la sesión que
lo abrió. Se envía en un input hidden, pero hidden no significa secreto ni
imposible de modificar. Su comprobación se hace en Python. No reemplaza la
autenticación: alguien anónimo también puede tener token para registrarse.

Al iniciar o cerrar sesión cambia el contexto y un formulario viejo de otra
pestaña puede tener un token anterior. En ese caso se pide recargar. Un 403 de
token y un 401 de falta de autenticación son errores diferentes.

Esto aporta protecciones básicas, no convierte al proyecto en un sistema de
producción. No incluye recuperación de cuenta, verificación de email, bloqueo
por intentos, análisis del contenido de imágenes ni revocación global de sesiones.

## 10. Base de datos que estás defendiendo

No se necesita cambiar el esquema anterior. Usuario guarda la cuenta; categoría,
las opciones disponibles; receta, la publicación; comentario, texto y autor; y
favorito, relaciones guardadas para una funcionalidad futura.

Un id INT AUTO_INCREMENT PRIMARY KEY identifica una fila. PRIMARY KEY exige
unicidad y ausencia de NULL; AUTO_INCREMENT genera valores, pero no promete que
los números queden sin saltos.

Las claves foráneas exigen referencias existentes. Una receta utiliza un usuario
y una categoría reales. Un comentario utiliza un usuario y una receta reales.
El id de usuario se repite en muchas recetas: una clave foránea no tiene por
qué ser única.

UNIQUE en mail y usuario impide duplicados. NOT NULL impide NULL, pero no el
texto vacío, de ahí la validación adicional. DEFAULT coloca un valor al omitir
la columna. CURRENT_TIMESTAMP completa la fecha y hora. ENUM limita opciones.

ON DELETE CASCADE elimina dependientes cuando se borra el padre. Eliminar un
usuario puede borrar sus recetas y, a través de ellas, comentarios y favoritos.
ON DELETE RESTRICT en categoría impide borrarla si sigue siendo utilizada.
No ocurre al revés: borrar una receta no borra al usuario ni a la categoría.

ENGINE=InnoDB selecciona el motor que soporta estas relaciones y transacciones.
utf8mb4 permite almacenar caracteres Unicode; la intercalación define cómo se
comparan y ordenan textos. El SQL usa CREATE e INSERT normales, sin IGNORE ni
IF NOT EXISTS, para seguir el estilo que pediste.

### Consultas útiles para practicar

```sql
SELECT id, nombre, apellido, mail
FROM usuario
WHERE estado = 'activo';

SELECT receta.nombre, categoria.nombre AS categoria
FROM receta
INNER JOIN categoria ON receta.id_categoria = categoria.id;

SELECT usuario.nombre, usuario.apellido, comentario.contenido
FROM usuario
INNER JOIN comentario ON usuario.id = comentario.id_usuario
WHERE usuario.id = 1;
```

Si te piden modificar el rol de una cuenta de prueba:

```sql
UPDATE usuario SET rol = 'admin' WHERE id = 1;
```

Eso cambia MySQL, pero no activa un panel en este alcance de la web. Para borrar
un comentario de prueba: `DELETE FROM comentario WHERE id = 1;`. Comprobá antes
el objetivo con un SELECT. Sin WHERE podés modificar o borrar todas las filas.
No ejecutes esos ejemplos sobre información que quieras conservar.

## 11. Errores: qué explicar sin trabarte

Los errores de formato se muestran antes de enviar con JavaScript. Si el JS se
saltea, Python vuelve a comprobarlos. Los duplicados y claves foráneas tienen
además protección de MySQL.

Un fallo de base se captura con mysql.connector.Error. Si era una operación de
escritura, el helper intenta rollback. Se devuelve un aviso 503, en HTML para
las páginas y en JSON para AJAX. El detalle técnico queda en la terminal.

Una receta inexistente produce 404. Un método HTTP incorrecto produce 405.
El límite MAX_CONTENT_LENGTH produce 413. No respondemos con una lista de
recetas falsa cuando la base no funciona: el error queda visible.

La pérdida de una respuesta AJAX no permite asegurar que el servidor no guardó
el comentario. No hay reintentos automáticos; se recomienda recargar y comprobar
antes de enviarlo otra vez. Desactivar el botón evita el doble clic mientras se
está esperando, no reemplaza todas las técnicas de control de duplicados posibles.

## 12. Herramientas del navegador para demostrarlo

Abrí F12 y la pestaña Network o Red. Activá conservar registro si querés seguir
una redirección. Mostrá un formulario válido: se observa POST, 302 y un nuevo GET.
En un registro inválido detenido por JS, no aparece ese POST.

En la búsqueda se ve un GET de tipo documento. En comentarios se ve un POST
de tipo fetch y una respuesta JSON. La dirección de la página permanece igual
y no se vuelve a cargar el documento completo.

En Aplicación o Almacenamiento, sección Cookies, se puede ver la cookie session.
En la petición se observa Cookie y al crear o cambiar sesión puede verse
Set-Cookie en la respuesta. No compartas el contenido de cookies reales.

Para verificar persistencia, recargá una receta tras comentar o ejecutá un
SELECT sobre comentario en phpMyAdmin. Para demostrar protección, repetí el
GET al perfil en un cliente que no esté autenticado.

## 13. Preguntas de final con respuestas cortas

### ¿Qué pasa al tocar un enlace?
El navegador pide su dirección por GET. Flask ejecuta la ruta correspondiente
y devuelve HTML o una redirección. Un enlace no ejecuta una consulta por sí mismo.

### ¿Qué pasa al tocar Registrarse?
JS valida, el formulario envía un POST, Python vuelve a validar, verifica
duplicados, genera el hash, inserta y redirige al login.

### ¿Por qué no alcanza con la validación de JavaScript?
Porque se ejecuta en el navegador y se puede desactivar o modificar. El servidor
no debe confiar en que haya ocurrido antes de recibir una petición.

### ¿Dónde se sabe quién publicó una receta o un comentario?
En Python, consultando al usuario de la sesión. No utilizamos un id de autor
elegido por el visitante ni confiamos en el nombre dibujado en la pantalla.

### ¿Por qué una misma URL de perfil muestra personas distintas?
Porque cada navegador envía su propia cookie. La ruta toma la identidad de la
sesión, no del texto de la URL.

### ¿Por qué copiar la URL a incógnito no inicia sesión?
Porque la URL no copia la cookie autenticada. Incógnito tiene almacenamiento
separado del perfil normal y debe iniciar su propia sesión.

### ¿Qué ocurre con mis datos al cerrar sesión?
Siguen en MySQL. Se elimina la identidad autenticada del contexto del navegador,
no el usuario de la tabla.

### ¿El token del formulario es la sesión?
No. Es una protección adicional de los POST vinculada a la sesión. No sustituye
la comprobación de que haya un usuario autenticado.

### ¿Se puede escribir directamente /perfil.html?
Sí, pero la ruta comprueba permisos igual. Sin sesión no entrega el perfil.
La seguridad no depende de que el botón esté oculto.

### ¿Cómo demuestra la página que usa AJAX?
Al publicar un comentario hay una petición fetch, una respuesta JSON y una nueva
tarjeta sin recargar el documento. Al recargar, se verifica que quedó en MySQL.

### ¿AJAX necesita XML o jQuery?
No. En esta versión usamos fetch del navegador, FormData para enviar y JSON
para responder. No hay librerías de frontend adicionales.

### ¿Qué es un callback?
Una función que entregamos para que otra parte del programa la ejecute cuando
corresponda. Hay callbacks en addEventListener y en los then de fetch.

### ¿Qué hace commit?
Confirma la modificación de la base. No modifica el DOM ni inicia sesión.
Rollback revierte cambios de una transacción todavía no confirmada.

### ¿Por qué no guardamos las fotos completas en MySQL?
En este diseño los archivos quedan en imagenes y la tabla guarda su nombre.
El HTML construye la dirección de ese archivo para mostrarlo.

### ¿Por qué se separó Python en módulos?
Para no repetir conexión y consultas, y para separar validaciones de las rutas.
Son funciones básicas importadas desde otros archivos, no una arquitectura
de clases ni un framework distinto.

### ¿Por qué parece que me deslogueo al guardar Python?
El modo debug puede reiniciar el proceso. Con una clave temporal nueva, la
cookie anterior ya no tiene una firma válida. La base de datos no se borró.

## 14. Orden recomendado para estudiar

Primero practicá el recorrido principal con PRUEBAS_MANUALES. Después aprendé
a explicar GET, POST, render_template y redirect. Seguís con sesiones e incógnito.
Luego mirás conexion.py y las consultas. Finalmente estudiás receta.js, porque
fetch es el único flujo que no navega al enviar.

No hace falta memorizar todo app.py de corrido. Ubicá qué función corresponde
a cada pantalla y seguí sus cuatro preguntas: qué recibe, qué comprueba, qué
consulta o guarda y qué devuelve. Esa estructura se repite en todo el proyecto.

Antes del examen dejá XAMPP funcionando, confirmá la carpeta correcta, registrá
una cuenta de prueba y verificá las fotos locales. No edites Python en medio de
la explicación de sesiones si no querés reiniciar el servidor por debug.

### Frase de cierre

"La interfaz no decide por sí sola quién está autenticado ni quién publica.
Esas comprobaciones están en Flask. MySQL conserva los datos, Jinja construye
las páginas y AJAX permite guardar un comentario y actualizar su sección sin
recargar. El proyecto es local y deliberadamente sencillo para poder seguir
cada petición de principio a fin."

## Referencias para repasar

Estas son fuentes de consulta, no archivos necesarios para ejecutar Recetapp.
La guía explica el comportamiento del código de esta versión.

- Flask, Quickstart: https://flask.palletsprojects.com/en/stable/quickstart/
- Flask, File uploads: https://flask.palletsprojects.com/en/stable/patterns/fileuploads/
- MDN, Using Fetch: https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch

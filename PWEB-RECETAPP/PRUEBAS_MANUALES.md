# Recetapp - práctica de la defensa

Ejecutá `python py/app.py` y abrí `http://127.0.0.1:5000`. Usá cuentas y
comentarios de prueba, no datos personales reales. No hace falta borrar tu base.

## Recorrido principal

1. Abrí Inicio sin sesión: se ven las recetas públicas y el acceso al registro.
2. Abrí Registro y enviá vacío: JavaScript muestra mensajes y no envía el POST.
3. Escribí un correo inválido y contraseñas distintas: aparecen los errores.
4. Registrá una cuenta válida. Se vuelve al login con el mensaje de éxito.
5. Intentá repetir correo o usuario: el servidor impide el duplicado.
6. Probá una contraseña incorrecta: no se inicia la sesión.
7. Iniciá sesión correctamente: se abre tu perfil.
8. Abrí Cargar receta. Probá tiempo cero o decimal: el formulario los rechaza.
9. Cargá una receta con una imagen pequeña. Se abre el detalle de esa receta.
10. Regresá al inicio y buscala por nombre y categoría. Cambian los parámetros
    de la URL y se vuelve a consultar MySQL. Probá también una búsqueda vacía.
11. Abrí el detalle y publicá un comentario. Aparece sin recargar la página.
12. Recargá la receta: el comentario sigue existiendo porque se guardó en MySQL.
13. Abrí Mi perfil: aparece la receta cargada por esa cuenta.
14. Cerrá sesión. Abrí de nuevo `/perfil.html`: vuelve al login.

## Prueba de incógnito / dos usuarios

1. Iniciá sesión con la cuenta A en una ventana normal y copiá la URL del perfil.
2. Pegala en una ventana de incógnito: se redirige al login.
3. Pegá en incógnito la URL de una receta pública: sí puede leerse, sin comentar.
4. Registrá o iniciá sesión con una cuenta B dentro de incógnito.
5. Abrí `/perfil.html`: ahora muestra a B. La ventana normal sigue siendo A.
6. Cerrá sesión en A: no cierra la sesión de B, que utiliza otras cookies.
7. En dos pestañas normales del mismo perfil, cerrá sesión en una y recargá la
   otra: también estará cerrada. No se promete que una pestaña ya dibujada cambie
   instantáneamente sin pedir otra respuesta al servidor.

## Mirar las peticiones en el navegador

1. Abrí F12 / Herramientas de desarrollador y la pestaña Network o Red.
2. Registro válido: aparece POST a `/registrarse.html`, respuesta 302 y luego
   GET a `/iniciar-sesion.html`.
3. Login válido: POST al login, 302 y GET a `/perfil.html`. Revisá Set-Cookie.
4. Búsqueda: GET a `/index.html?buscar=...&categoria=...` de tipo documento.
5. Comentario: POST a `/api/comentarios`, tipo fetch, código 201 y respuesta JSON.
6. En Aplicación/Storage, mirá Cookies: Flask utiliza la cookie `session`.
7. No muestres ni compartas cookies de cuentas reales, contraseñas o claves.

## Errores sencillos para demostrar

- `/receta.html?id=999999`: aviso 404 si no existe.
- Imagen `.html` o `.txt`: se rechaza; no se crea la receta.
- Formulario mayor de 5 MB: aviso 413.
- Apagá MySQL temporalmente: Inicio muestra un aviso 503. Volvé a iniciarlo.
- Abrí una receta en una pestaña, cerrá sesión en otra y tratá de comentar en la
  primera: la API no guarda con una sesión inválida. Puede mostrar que hay que
  recargar si cambió el token, o que la sesión terminó.

## SQL para comprobar los resultados

```sql
USE recetapp;

SELECT id, nombre, apellido, mail, usuario, estado, rol FROM usuario;

SELECT id, id_usuario, id_categoria, nombre, estado, imagen FROM receta;

SELECT comentario.contenido, usuario.nombre, receta.nombre AS receta
FROM comentario
INNER JOIN usuario ON comentario.id_usuario = usuario.id
INNER JOIN receta ON comentario.id_receta = receta.id;
```

No ejecutes `DROP DATABASE`, `DELETE` sin `WHERE` ni vuelvas a importar el SQL
durante el recorrido. La guía incluye ejemplos para practicar cambios sobre
registros de prueba cuando el profesor lo pida.

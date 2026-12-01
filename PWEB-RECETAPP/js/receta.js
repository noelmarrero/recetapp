var formularioComentario = document.getElementById("formulario-comentario");
var textoComentario = document.getElementById("texto-comentario");
var errorComentario = document.getElementById("error-texto-comentario");
var resultadoComentario = document.getElementById("resultado-comentario");
var botonComentar = document.getElementById("boton-comentar");


// Crea los elementos para mostrar el comentario recibido desde Flask.
function agregarComentario(comentario) {
    var tarjeta = document.createElement("article");
    var autor = document.createElement("h3");
    var contenido = document.createElement("p");
    var fecha = document.createElement("small");
    var lista = document.getElementById("lista-comentarios");
    var avisoVacio = document.getElementById("sin-comentarios");

    tarjeta.classList.add("comentario");
    autor.textContent = comentario.autor;
    contenido.textContent = comentario.contenido;
    fecha.textContent = comentario.fecha;

    tarjeta.appendChild(autor);
    tarjeta.appendChild(contenido);
    tarjeta.appendChild(fecha);
    lista.insertBefore(tarjeta, lista.firstChild);

    if (avisoVacio !== null) {
        avisoVacio.classList.add("oculto");
    }
}


formularioComentario.addEventListener("submit", function(evento) {
    // Impide que el formulario cambie de página como lo haría normalmente.
    evento.preventDefault();

    if (botonComentar.disabled === true) {
        return;
    }

    errorComentario.textContent = "";
    resultadoComentario.textContent = "";
    textoComentario.classList.remove("campo-error");

    if (textoComentario.value.trim() === "" || textoComentario.value.length > 1000) {
        errorComentario.textContent = "Escribí un comentario de entre 1 y 1000 caracteres.";
        textoComentario.classList.add("campo-error");
        return;
    }

    // FormData incluye contenido, id_receta y el token oculto del formulario.
    var datosFormulario = new FormData(formularioComentario);
    botonComentar.disabled = true;
    botonComentar.textContent = "Enviando...";

    // AJAX con fetch: envía un POST en segundo plano, sin recargar el documento.
    fetch(formularioComentario.action, {
        method: "POST",
        body: datosFormulario
    })
    .then(function(respuesta) {
        return respuesta.json();
    })
    .then(function(datos) {
        if (datos.ok === true) {
            agregarComentario(datos.comentario);
            textoComentario.value = "";
            resultadoComentario.textContent = "Comentario publicado.";
        } else {
            errorComentario.textContent = datos.mensaje;
        }
    })
    .catch(function() {
        errorComentario.textContent = "No se pudo recibir la respuesta. Revisá la conexión y recargá antes de reintentar.";
    })
    .finally(function() {
        botonComentar.disabled = false;
        botonComentar.textContent = "Publicar comentario";
    });
});

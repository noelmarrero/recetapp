var parametrosReceta = new URLSearchParams(window.location.search);
var idReceta = parametrosReceta.get("id");
var mensajePagina = document.getElementById("mensaje-pagina");
var formularioComentario = document.getElementById("formulario-comentario");
var formularioFavorito = document.getElementById("formulario-favorito");

function completarLista(texto, lista) {
    lista.textContent = "";
    var lineas = texto.split("\n");
    for (var i = 0; i < lineas.length; i++) {
        if (lineas[i].trim() !== "") {
            var elemento = document.createElement("li");
            elemento.textContent = lineas[i].trim();
            lista.appendChild(elemento);
        }
    }
}

function cargarReceta() {
    fetch("api/receta?id=" + encodeURIComponent(idReceta))
        .then(recibirRespuesta)
        .then(function(datos) {
            if (datos.ok === false) {
                mensajePagina.textContent = datos.mensaje;
                document.getElementById("detalle-receta").classList.add("oculto");
                return;
            }
            mensajePagina.textContent = "";
            var receta = datos.receta;
            document.title = receta.nombre + " - Recetapp";
            document.getElementById("nombre-receta").textContent = receta.nombre;
            document.getElementById("descripcion-receta").textContent = receta.descripcion;
            document.getElementById("categoria-receta").textContent = receta.categoria;
            document.getElementById("tiempo-receta").textContent = receta.tiempo;
            document.getElementById("dificultad-receta").textContent = receta.dificultad;
            document.getElementById("porciones-receta").textContent = receta.porciones;

            var imagen = document.getElementById("imagen-receta");
            imagen.src = "imagenes/" + receta.imagen;
            imagen.alt = receta.nombre;
            var autor = document.getElementById("autor-receta");
            autor.textContent = receta.autor_nombre + " " + receta.autor_apellido;
            autor.href = "perfil-publico.html?id=" + receta.id_usuario;

            completarLista(receta.ingredientes, document.getElementById("ingredientes-receta"));
            completarLista(receta.preparacion, document.getElementById("pasos-receta"));
            document.getElementById("id-comentario").value = receta.id;
            document.getElementById("id-favorito").value = receta.id;
            if (datos.es_favorita === true) {
                document.getElementById("boton-favorito").textContent = "Quitar de favoritos";
            } else {
                document.getElementById("boton-favorito").textContent = "Guardar en favoritos";
            }

            var lista = document.getElementById("lista-comentarios");
            lista.textContent = "";
            document.getElementById("sin-comentarios").classList.remove("oculto");
            if (datos.comentarios.length > 0) {
                document.getElementById("sin-comentarios").classList.add("oculto");
            }
            for (var i = 0; i < datos.comentarios.length; i++) {
                var comentario = datos.comentarios[i];
                var tarjeta = document.getElementById("modelo-comentario").cloneNode(true);
                tarjeta.removeAttribute("id");
                tarjeta.classList.remove("oculto");
                tarjeta.querySelector(".autor-comentario").textContent = comentario.nombre + " " + comentario.apellido;
                tarjeta.querySelector(".contenido-comentario").textContent = comentario.contenido;
                tarjeta.querySelector(".fecha-comentario").textContent = comentario.fechahora;
                lista.appendChild(tarjeta);
            }
            document.getElementById("detalle-receta").classList.remove("oculto");
        })
        .catch(function() {
            mensajePagina.textContent = "No se pudo cargar la receta. Revisá que Python siga funcionando.";
        });
}

formularioComentario.addEventListener("submit", function(evento) {
    evento.preventDefault();
    var texto = document.getElementById("texto-comentario");
    var error = document.getElementById("error-texto-comentario");
    var resultado = document.getElementById("resultado-comentario");
    var boton = document.getElementById("boton-comentar");
    if (boton.disabled === true) {
        return;
    }
    error.textContent = "";
    resultado.textContent = "";
    if (texto.value.trim() === "" || texto.value.trim().length > 1000) {
        error.textContent = "Escribí entre 1 y 1000 caracteres.";
        return;
    }
    boton.disabled = true;
    fetch("api/comentarios", {
        method: "POST",
        body: new FormData(formularioComentario)
    })
        .then(recibirRespuesta)
        .then(function(datos) {
            boton.disabled = false;
            if (datos.ok === true) {
                texto.value = "";
                resultado.textContent = "Comentario publicado.";
                cargarReceta();
            } else {
                error.textContent = datos.mensaje;
            }
        })
        .catch(function() {
            boton.disabled = false;
            error.textContent = "No se pudo enviar el comentario.";
        });
});

formularioFavorito.addEventListener("submit", function(evento) {
    evento.preventDefault();
    var boton = document.getElementById("boton-favorito");
    boton.disabled = true;
    fetch("api/favorito", {
        method: "POST",
        body: new FormData(formularioFavorito)
    })
        .then(recibirRespuesta)
        .then(function(datos) {
            boton.disabled = false;
            if (datos.ok === true) {
                cargarReceta();
            } else {
                mensajePagina.textContent = datos.mensaje;
            }
        })
        .catch(function() {
            boton.disabled = false;
            mensajePagina.textContent = "No se pudo guardar el favorito.";
        });
});

cargarReceta();

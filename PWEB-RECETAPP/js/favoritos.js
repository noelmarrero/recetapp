var mensajePagina = document.getElementById("mensaje-pagina");

function cargarFavoritos() {
    fetch("api/favoritos")
        .then(recibirRespuesta)
        .then(function(datos) {
            if (datos.ok === false) {
                mensajePagina.textContent = datos.mensaje;
                return;
            }
            var lista = document.getElementById("lista-recetas");
            lista.textContent = "";
            mensajePagina.textContent = "";
            if (datos.recetas.length === 0) {
                mensajePagina.textContent = "Todavía no tenés recetas favoritas.";
            }
            for (var i = 0; i < datos.recetas.length; i++) {
                var receta = datos.recetas[i];
                var tarjeta = crearTarjeta(receta);
                if (receta.estado !== "disponible") {
                    tarjeta.querySelector(".enlace-receta").classList.add("oculto");
                    tarjeta.querySelector(".estado-receta").textContent = "Esta receta no está disponible.";
                }
                var formulario = tarjeta.querySelector(".formulario-quitar");
                formulario.elements["id_receta"].value = receta.id;
                formulario.addEventListener("submit", quitarFavorito);
                lista.appendChild(tarjeta);
            }
        })
        .catch(function() {
            mensajePagina.textContent = "No se pudieron cargar los favoritos.";
        });
}

function quitarFavorito(evento) {
    evento.preventDefault();
    var boton = this.querySelector("button");
    boton.disabled = true;
    fetch("api/favorito", {
        method: "POST",
        body: new FormData(this)
    })
        .then(recibirRespuesta)
        .then(function(datos) {
            boton.disabled = false;
            if (datos.ok === true) {
                cargarFavoritos();
            } else {
                mensajePagina.textContent = datos.mensaje;
            }
        })
        .catch(function() {
            boton.disabled = false;
            mensajePagina.textContent = "No se pudo quitar el favorito.";
        });
}

cargarFavoritos();

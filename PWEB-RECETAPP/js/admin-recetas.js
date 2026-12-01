var todasLasRecetas = [];
var selectorCategoria = document.getElementById("filtro-receta");
var mensajePagina = document.getElementById("mensaje-pagina");

function mostrarRecetas() {
    var lista = document.getElementById("lista-recetas-admin");
    lista.textContent = "";
    var cantidad = 0;
    for (var i = 0; i < todasLasRecetas.length; i++) {
        var receta = todasLasRecetas[i];
        if (selectorCategoria.value === "0" || selectorCategoria.value === String(receta.id_categoria)) {
            var tarjeta = document.getElementById("modelo-receta-admin").cloneNode(true);
            tarjeta.removeAttribute("id");
            tarjeta.classList.remove("oculto");
            tarjeta.querySelector(".nombre-receta").textContent = receta.nombre;
            tarjeta.querySelector(".autor-receta").textContent = receta.autor_usuario;
            tarjeta.querySelector(".categoria-receta").textContent = receta.categoria;
            tarjeta.querySelector(".imagen-receta").src = "imagenes/" + receta.imagen;
            tarjeta.querySelector(".imagen-receta").alt = receta.nombre;
            var formulario = tarjeta.querySelector(".formulario-estado");
            formulario.elements["id_receta"].value = receta.id;
            formulario.elements["estado"].value = receta.estado;
            formulario.addEventListener("submit", guardarEstado);
            lista.appendChild(tarjeta);
            cantidad++;
        }
    }
    if (cantidad === 0) {
        mensajePagina.textContent = "No hay recetas para esta categoría.";
    }
}

function cargarRecetas() {
    fetch("api/admin/recetas")
        .then(recibirRespuesta)
        .then(function(datos) {
            if (datos.ok === false) {
                mensajePagina.textContent = datos.mensaje;
                return;
            }
            todasLasRecetas = datos.recetas;
            mostrarRecetas();
        })
        .catch(function() {
            mensajePagina.textContent = "No se pudieron cargar las recetas.";
        });
}

function guardarEstado(evento) {
    evento.preventDefault();
    var boton = this.querySelector("button");
    boton.disabled = true;
    fetch("api/admin/estado-receta", {
        method: "POST",
        body: new FormData(this)
    })
        .then(recibirRespuesta)
        .then(function(datos) {
            boton.disabled = false;
            mensajePagina.textContent = datos.mensaje;
            if (datos.ok === true) {
                cargarRecetas();
            }
        })
        .catch(function() {
            boton.disabled = false;
            mensajePagina.textContent = "No se pudo guardar el estado.";
        });
}

selectorCategoria.addEventListener("change", function() {
    mensajePagina.textContent = "";
    mostrarRecetas();
});

fetch("api/categorias")
    .then(recibirRespuesta)
    .then(function(datos) {
        if (datos.ok === false) {
            mensajePagina.textContent = datos.mensaje;
            return;
        }
        for (var i = 0; i < datos.categorias.length; i++) {
            var opcion = document.createElement("option");
            opcion.value = datos.categorias[i].id;
            opcion.textContent = datos.categorias[i].nombre;
            selectorCategoria.appendChild(opcion);
        }
    })
    .catch(function() {
        mensajePagina.textContent = "No se pudieron cargar las categorías.";
    });

cargarRecetas();

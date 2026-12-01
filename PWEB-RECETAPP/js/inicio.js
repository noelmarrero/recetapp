var formularioBusqueda = document.getElementById("formulario-busqueda");
var selectorCategoria = document.getElementById("categoria");
var mensajePagina = document.getElementById("mensaje-pagina");

function cargarRecetas() {
    var parametros = new URLSearchParams(new FormData(formularioBusqueda));
    mensajePagina.textContent = "Cargando recetas...";
    fetch("api/recetas?" + parametros.toString())
        .then(recibirRespuesta)
        .then(function(datos) {
            var lista = document.getElementById("lista-recetas");
            lista.textContent = "";
            if (datos.ok === false) {
                mensajePagina.textContent = datos.mensaje;
                return;
            }
            mensajePagina.textContent = "";
            if (datos.recetas.length === 0) {
                mensajePagina.textContent = "No hay recetas para esta búsqueda.";
            }
            for (var i = 0; i < datos.recetas.length; i++) {
                var receta = datos.recetas[i];
                var tarjeta = crearTarjeta(receta);
                tarjeta.querySelector(".categoria-receta").textContent = receta.categoria;
                tarjeta.querySelector(".tiempo-receta").textContent = receta.tiempo;
                var formulario = tarjeta.querySelector(".formulario-favorito");
                formulario.elements["id_receta"].value = receta.id;
                if (receta.id_favorito !== null) {
                    formulario.querySelector("button").textContent = "Quitar de favoritos";
                }
                formulario.addEventListener("submit", guardarFavorito);
                lista.appendChild(tarjeta);
            }
        })
        .catch(function() {
            mensajePagina.textContent = "No se pudieron cargar las recetas. Abrí la página desde http://127.0.0.1:5000.";
        });
}

function guardarFavorito(evento) {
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
                cargarRecetas();
            } else {
                mensajePagina.textContent = datos.mensaje;
            }
        })
        .catch(function() {
            boton.disabled = false;
            mensajePagina.textContent = "No se pudo guardar el favorito.";
        });
}

formularioBusqueda.addEventListener("submit", function(evento) {
    evento.preventDefault();
    cargarRecetas();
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
        var parametros = new URLSearchParams(window.location.search);
        document.getElementById("buscar-receta").value = parametros.get("buscar") || "";
        selectorCategoria.value = parametros.get("categoria") || "0";
        cargarRecetas();
    })
    .catch(function() {
        mensajePagina.textContent = "Para cargar los datos, abrí http://127.0.0.1:5000 con Python y MySQL encendidos.";
    });

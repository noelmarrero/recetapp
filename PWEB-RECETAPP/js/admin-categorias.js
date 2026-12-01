var formularioCategoria = document.getElementById("formulario-categoria");
var mensajePagina = document.getElementById("mensaje-pagina");

function cargarCategorias() {
    fetch("api/admin/categorias")
        .then(recibirRespuesta)
        .then(function(datos) {
            if (datos.ok === false) {
                mensajePagina.textContent = datos.mensaje;
                return;
            }
            var lista = document.getElementById("lista-categorias");
            lista.textContent = "";
            for (var i = 0; i < datos.categorias.length; i++) {
                var categoria = datos.categorias[i];
                var fila = document.getElementById("modelo-categoria").cloneNode(true);
                fila.removeAttribute("id");
                fila.querySelector(".nombre-categoria").textContent = categoria.nombre;
                var formulario = fila.querySelector(".formulario-eliminar");
                formulario.elements["id_categoria"].value = categoria.id;
                formulario.addEventListener("submit", eliminarCategoria);
                lista.appendChild(fila);
            }
            if (datos.categorias.length === 0) {
                mensajePagina.textContent = "Todavía no hay categorías.";
            }
        })
        .catch(function() {
            mensajePagina.textContent = "No se pudieron cargar las categorías.";
        });
}

formularioCategoria.addEventListener("submit", function(evento) {
    evento.preventDefault();
    var nombre = document.getElementById("nueva-categoria");
    var error = document.getElementById("error-categoria");
    var boton = formularioCategoria.querySelector("button");
    error.textContent = "";
    if (nombre.value.trim() === "" || nombre.value.trim().length > 30) {
        error.textContent = "Escribí entre 1 y 30 caracteres.";
        return;
    }
    boton.disabled = true;
    fetch("api/admin/categorias", {
        method: "POST",
        body: new FormData(formularioCategoria)
    })
        .then(recibirRespuesta)
        .then(function(datos) {
            boton.disabled = false;
            if (datos.ok === true) {
                nombre.value = "";
                mensajePagina.textContent = datos.mensaje;
                cargarCategorias();
            } else {
                error.textContent = datos.mensaje;
            }
        })
        .catch(function() {
            boton.disabled = false;
            error.textContent = "No se pudo crear la categoría.";
        });
});

function eliminarCategoria(evento) {
    evento.preventDefault();
    if (confirm("¿Querés eliminar esta categoría?") === false) {
        return;
    }
    var boton = this.querySelector("button");
    boton.disabled = true;
    fetch("api/admin/eliminar-categoria", {
        method: "POST",
        body: new FormData(this)
    })
        .then(recibirRespuesta)
        .then(function(datos) {
            boton.disabled = false;
            mensajePagina.textContent = datos.mensaje;
            if (datos.ok === true) {
                cargarCategorias();
            }
        })
        .catch(function() {
            boton.disabled = false;
            mensajePagina.textContent = "No se pudo eliminar la categoría.";
        });
}

cargarCategorias();

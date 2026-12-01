var formularioReceta = document.getElementById("formulario-receta");

fetch("api/categorias")
    .then(recibirRespuesta)
    .then(function(datos) {
        if (datos.ok === false) {
            document.getElementById("error-formulario").textContent = datos.mensaje;
            return;
        }
        var selector = document.getElementById("categoria-receta");
        for (var i = 0; i < datos.categorias.length; i++) {
            var opcion = document.createElement("option");
            opcion.value = datos.categorias[i].id;
            opcion.textContent = datos.categorias[i].nombre;
            selector.appendChild(opcion);
        }
    })
    .catch(function() {
        document.getElementById("error-formulario").textContent = "No se pudieron cargar las categorías. Abrí la página desde Flask.";
    });

formularioReceta.addEventListener("submit", function(evento) {
    evento.preventDefault();

    var nombre = document.getElementById("nombre-receta");
    var descripcion = document.getElementById("descripcion");
    var ingredientes = document.getElementById("ingredientes");
    var preparacion = document.getElementById("preparacion");
    var tiempo = document.getElementById("tiempo");
    var porciones = document.getElementById("porciones");
    var formularioValido = true;

    document.getElementById("error-formulario").textContent = "";
    document.getElementById("error-nombre-receta").textContent = "";
    document.getElementById("error-descripcion").textContent = "";
    document.getElementById("error-ingredientes").textContent = "";
    document.getElementById("error-preparacion").textContent = "";
    document.getElementById("error-tiempo").textContent = "";
    document.getElementById("error-porciones").textContent = "";

    nombre.classList.remove("campo-error");
    descripcion.classList.remove("campo-error");
    ingredientes.classList.remove("campo-error");
    preparacion.classList.remove("campo-error");
    tiempo.classList.remove("campo-error");
    porciones.classList.remove("campo-error");

    if (nombre.value.trim() === "") {
        document.getElementById("error-nombre-receta").textContent = "Escribí el nombre de la receta.";
        nombre.classList.add("campo-error");
        formularioValido = false;
    }

    if (descripcion.value.trim() === "") {
        document.getElementById("error-descripcion").textContent = "Agregá una descripción.";
        descripcion.classList.add("campo-error");
        formularioValido = false;
    }

    if (ingredientes.value.trim() === "") {
        document.getElementById("error-ingredientes").textContent = "Agregá al menos un ingrediente.";
        ingredientes.classList.add("campo-error");
        formularioValido = false;
    }

    if (preparacion.value.trim() === "") {
        document.getElementById("error-preparacion").textContent = "Explicá cómo preparar la receta.";
        preparacion.classList.add("campo-error");
        formularioValido = false;
    }

    if (!/^[0-9]{1,4}$/.test(tiempo.value) || Number(tiempo.value) < 1 || Number(tiempo.value) > 1440) {
        document.getElementById("error-tiempo").textContent = "Indicá entre 1 y 1440 minutos, sin decimales.";
        tiempo.classList.add("campo-error");
        formularioValido = false;
    }

    if (!/^[0-9]{1,3}$/.test(porciones.value) || Number(porciones.value) < 1 || Number(porciones.value) > 100) {
        document.getElementById("error-porciones").textContent = "Indicá entre 1 y 100 porciones, sin decimales.";
        porciones.classList.add("campo-error");
        formularioValido = false;
    }

    if (formularioValido === true) {
        if (document.getElementById("categoria-receta").value === "") {
            document.getElementById("error-formulario").textContent = "Elegí una categoría.";
            return;
        }
        var boton = formularioReceta.querySelector("button[type='submit']");
        if (boton.disabled === true) {
            return;
        }
        boton.disabled = true;

        fetch("api/publicar-receta", {
            method: "POST",
            body: new FormData(formularioReceta)
        })
            .then(recibirRespuesta)
            .then(function(datos) {
                boton.disabled = false;
                if (datos.ok === true) {
                    window.location.href = "receta.html?id=" + datos.id_receta;
                } else {
                    document.getElementById("error-formulario").textContent = datos.mensaje;
                }
            })
            .catch(function() {
                boton.disabled = false;
                document.getElementById("error-formulario").textContent = "No se pudo publicar. Revisá que Python siga funcionando.";
            });
    }
});

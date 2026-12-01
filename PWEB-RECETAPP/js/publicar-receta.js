var formularioReceta = document.getElementById("formulario-receta");

formularioReceta.addEventListener("submit", function(evento) {
    evento.preventDefault();

    var nombre = document.getElementById("nombre-receta");
    var descripcion = document.getElementById("descripcion");
    var ingredientes = document.getElementById("ingredientes");
    var preparacion = document.getElementById("preparacion");
    var tiempo = document.getElementById("tiempo");
    var porciones = document.getElementById("porciones");
    var formularioValido = true;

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
        formularioReceta.submit();
    }
});

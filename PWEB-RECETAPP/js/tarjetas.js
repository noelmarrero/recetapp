// El modelo está escrito en el HTML. Se copia sin cambiar el original.
function crearTarjeta(receta) {
    var modelo = document.getElementById("modelo-receta");
    var tarjeta = modelo.cloneNode(true);
    tarjeta.removeAttribute("id");
    tarjeta.classList.remove("oculto");

    tarjeta.querySelector(".nombre-receta").textContent = receta.nombre;
    tarjeta.querySelector(".descripcion-receta").textContent = receta.descripcion;
    tarjeta.querySelector(".enlace-receta").href = "receta.html?id=" + receta.id;

    var imagen = tarjeta.querySelector(".imagen-receta");
    imagen.src = "imagenes/" + receta.imagen;
    imagen.alt = receta.nombre;
    imagen.addEventListener("error", function() {
        this.src = "imagenes/logo-recetapp.png";
    }, {once: true});
    return tarjeta;
}

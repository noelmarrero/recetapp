var parametrosPerfil = new URLSearchParams(window.location.search);
var mensajePagina = document.getElementById("mensaje-pagina");

fetch("api/perfil-publico?id=" + encodeURIComponent(parametrosPerfil.get("id")))
    .then(recibirRespuesta)
    .then(function(datos) {
        if (datos.ok === false) {
            mensajePagina.textContent = datos.mensaje;
            return;
        }
        var usuario = datos.usuario;
        document.getElementById("nombre-perfil").textContent = usuario.nombre + " " + usuario.apellido;
        document.getElementById("usuario-perfil").textContent = "@" + usuario.usuario;
        document.getElementById("descripcion-perfil").textContent = usuario.sobre_mi || "Todavía no agregó una descripción.";
        document.getElementById("iniciales-perfil").textContent = usuario.nombre.charAt(0) + usuario.apellido.charAt(0);
        var lista = document.getElementById("lista-recetas");
        for (var i = 0; i < datos.recetas.length; i++) {
            lista.appendChild(crearTarjeta(datos.recetas[i]));
        }
        if (datos.recetas.length === 0) {
            mensajePagina.textContent = "Este usuario todavía no tiene recetas disponibles.";
        }
    })
    .catch(function() {
        mensajePagina.textContent = "No se pudo cargar el perfil.";
    });

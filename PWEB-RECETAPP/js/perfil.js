var mensajePagina = document.getElementById("mensaje-pagina");

function cargarPerfil() {
    fetch("api/perfil")
        .then(recibirRespuesta)
        .then(function(datos) {
            if (datos.ok === false) {
                mensajePagina.textContent = datos.mensaje;
                return;
            }
            var usuario = datos.usuario;
            document.getElementById("nombre-perfil").textContent = usuario.nombre + " " + usuario.apellido;
            document.getElementById("usuario-perfil").textContent = "@" + usuario.usuario;
            document.getElementById("correo-perfil").textContent = usuario.mail;
            document.getElementById("descripcion-perfil").textContent = usuario.sobre_mi || "Todavía no agregaste una descripción.";
            document.getElementById("iniciales-perfil").textContent = usuario.nombre.charAt(0) + usuario.apellido.charAt(0);

            var lista = document.getElementById("lista-recetas");
            lista.textContent = "";
            mensajePagina.textContent = "";
            if (datos.recetas.length === 0) {
                mensajePagina.textContent = "Todavía no publicaste recetas.";
            }
            for (var i = 0; i < datos.recetas.length; i++) {
                var receta = datos.recetas[i];
                var tarjeta = crearTarjeta(receta);
                tarjeta.querySelector(".estado-receta").textContent = "Estado: " + receta.estado.replace("_", " ");
                if (receta.estado !== "disponible") {
                    tarjeta.querySelector(".enlace-receta").classList.add("oculto");
                }
                var formulario = tarjeta.querySelector(".formulario-estado");
                formulario.elements["id_receta"].value = receta.id;
                formulario.elements["estado"].value = receta.estado;
                if (receta.estado === "en_revision") {
                    formulario.classList.add("oculto");
                }
                formulario.addEventListener("submit", guardarEstado);
                lista.appendChild(tarjeta);
            }
        })
        .catch(function() {
            mensajePagina.textContent = "No se pudo cargar el perfil. Revisá que Python siga funcionando.";
        });
}

function guardarEstado(evento) {
    evento.preventDefault();
    var boton = this.querySelector("button");
    boton.disabled = true;
    fetch("api/estado-receta", {
        method: "POST",
        body: new FormData(this)
    })
        .then(recibirRespuesta)
        .then(function(datos) {
            boton.disabled = false;
            if (datos.ok === true) {
                cargarPerfil();
            } else {
                mensajePagina.textContent = datos.mensaje;
            }
        })
        .catch(function() {
            boton.disabled = false;
            mensajePagina.textContent = "No se pudo guardar el estado.";
        });
}

cargarPerfil();

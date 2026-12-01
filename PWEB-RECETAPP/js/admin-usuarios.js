var todosLosUsuarios = [];
var idUsuarioActual = 0;
var filtroUsuario = document.getElementById("filtro-usuario");
var mensajePagina = document.getElementById("mensaje-pagina");

function mostrarUsuarios() {
    var lista = document.getElementById("lista-usuarios-admin");
    lista.textContent = "";
    var cantidad = 0;
    for (var i = 0; i < todosLosUsuarios.length; i++) {
        var usuario = todosLosUsuarios[i];
        var mostrar = false;
        if (filtroUsuario.value === "todos") {
            mostrar = true;
        } else if (filtroUsuario.value === "si" && usuario.cantidad_recetas > 0) {
            mostrar = true;
        } else if (filtroUsuario.value === "no" && usuario.cantidad_recetas === 0) {
            mostrar = true;
        }
        if (mostrar === true) {
            var tarjeta = document.getElementById("modelo-usuario").cloneNode(true);
            tarjeta.removeAttribute("id");
            tarjeta.classList.remove("oculto");
            tarjeta.querySelector(".nombre-usuario").textContent = usuario.nombre + " " + usuario.apellido;
            tarjeta.querySelector(".cuenta-usuario").textContent = "@" + usuario.usuario;
            tarjeta.querySelector(".cantidad-recetas").textContent = usuario.cantidad_recetas + " recetas publicadas";
            tarjeta.querySelector(".rol-usuario").textContent = "Rol: " + usuario.rol;
            var formulario = tarjeta.querySelector(".formulario-estado");
            formulario.elements["id_usuario"].value = usuario.id;
            formulario.elements["estado"].value = usuario.estado;
            if (usuario.id === idUsuarioActual) {
                formulario.elements["estado"].disabled = true;
                formulario.querySelector("button").disabled = true;
            }
            formulario.addEventListener("submit", guardarEstado);
            lista.appendChild(tarjeta);
            cantidad++;
        }
    }
    if (cantidad === 0) {
        mensajePagina.textContent = "No hay usuarios para este filtro.";
    }
}

function cargarUsuarios() {
    fetch("api/admin/usuarios")
        .then(recibirRespuesta)
        .then(function(datos) {
            if (datos.ok === false) {
                mensajePagina.textContent = datos.mensaje;
                return;
            }
            todosLosUsuarios = datos.usuarios;
            idUsuarioActual = datos.id_actual;
            mostrarUsuarios();
        })
        .catch(function() {
            mensajePagina.textContent = "No se pudieron cargar los usuarios.";
        });
}

function guardarEstado(evento) {
    evento.preventDefault();
    var boton = this.querySelector("button");
    boton.disabled = true;
    fetch("api/admin/estado-usuario", {
        method: "POST",
        body: new FormData(this)
    })
        .then(recibirRespuesta)
        .then(function(datos) {
            boton.disabled = false;
            mensajePagina.textContent = datos.mensaje;
            if (datos.ok === true) {
                cargarUsuarios();
            }
        })
        .catch(function() {
            boton.disabled = false;
            mensajePagina.textContent = "No se pudo guardar el estado.";
        });
}

filtroUsuario.addEventListener("change", function() {
    mensajePagina.textContent = "";
    mostrarUsuarios();
});

cargarUsuarios();

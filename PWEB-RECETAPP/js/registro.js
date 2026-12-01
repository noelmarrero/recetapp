var formularioRegistro = document.getElementById("formulario-registro");
var mostrarContrasenas = document.getElementById("mostrar-contrasena");
var expresionCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

formularioRegistro.addEventListener("submit", function(evento) {
    evento.preventDefault();

    var nombre = document.getElementById("nombre");
    var apellido = document.getElementById("apellido");
    var correo = document.getElementById("correo");
    var usuario = document.getElementById("usuario");
    var contrasena = document.getElementById("contrasena");
    var repetirContrasena = document.getElementById("repetir-contrasena");
    var formularioValido = true;

    document.getElementById("error-formulario").textContent = "";
    document.getElementById("error-nombre").textContent = "";
    document.getElementById("error-apellido").textContent = "";
    document.getElementById("error-correo").textContent = "";
    document.getElementById("error-usuario").textContent = "";
    document.getElementById("error-contrasena").textContent = "";
    document.getElementById("error-repetir").textContent = "";

    nombre.classList.remove("campo-error");
    apellido.classList.remove("campo-error");
    correo.classList.remove("campo-error");
    usuario.classList.remove("campo-error");
    contrasena.classList.remove("campo-error");
    repetirContrasena.classList.remove("campo-error");

    if (nombre.value.trim() === "") {
        document.getElementById("error-nombre").textContent = "Ingresá tu nombre.";
        nombre.classList.add("campo-error");
        formularioValido = false;
    }

    if (apellido.value.trim() === "") {
        document.getElementById("error-apellido").textContent = "Ingresá tu apellido.";
        apellido.classList.add("campo-error");
        formularioValido = false;
    }

    if (correo.value.trim() === "") {
        document.getElementById("error-correo").textContent = "Ingresá tu correo electrónico.";
        correo.classList.add("campo-error");
        formularioValido = false;
    } else if (!expresionCorreo.test(correo.value.trim())) {
        document.getElementById("error-correo").textContent = "Ingresá un correo válido.";
        correo.classList.add("campo-error");
        formularioValido = false;
    }

    if (!/^[A-Za-z0-9_]{3,30}$/.test(usuario.value.trim())) {
        document.getElementById("error-usuario").textContent = "Usá de 3 a 30 letras, números o guiones bajos.";
        usuario.classList.add("campo-error");
        formularioValido = false;
    }

    if (contrasena.value.length < 6 || contrasena.value.length > 128) {
        document.getElementById("error-contrasena").textContent = "Usá entre 6 y 128 caracteres.";
        contrasena.classList.add("campo-error");
        formularioValido = false;
    }

    if (repetirContrasena.value === "") {
        document.getElementById("error-repetir").textContent = "Repetí la contraseña.";
        repetirContrasena.classList.add("campo-error");
        formularioValido = false;
    } else if (contrasena.value !== repetirContrasena.value) {
        document.getElementById("error-repetir").textContent = "Las contraseñas no coinciden.";
        repetirContrasena.classList.add("campo-error");
        formularioValido = false;
    }

    if (formularioValido === true) {
        var boton = formularioRegistro.querySelector("button[type='submit']");
        if (boton.disabled === true) {
            return;
        }
        boton.disabled = true;

        fetch("api/registro", {
            method: "POST",
            body: new FormData(formularioRegistro)
        })
            .then(recibirRespuesta)
            .then(function(datos) {
                boton.disabled = false;
                if (datos.ok === true) {
                    window.location.href = "iniciar-sesion.html?registro=1";
                } else {
                    document.getElementById("error-formulario").textContent = datos.mensaje;
                }
            })
            .catch(function() {
                boton.disabled = false;
                document.getElementById("error-formulario").textContent = "No se pudo enviar. Abrí la página desde http://127.0.0.1:5000.";
            });
    }
});

mostrarContrasenas.addEventListener("change", function() {
    var contrasena = document.getElementById("contrasena");
    var repetirContrasena = document.getElementById("repetir-contrasena");

    if (mostrarContrasenas.checked === true) {
        contrasena.type = "text";
        repetirContrasena.type = "text";
    } else {
        contrasena.type = "password";
        repetirContrasena.type = "password";
    }
});

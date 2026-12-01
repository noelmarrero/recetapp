var formularioLogin = document.getElementById("formulario-login");
var mostrarContrasena = document.getElementById("mostrar-contrasena");
var expresionCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

var parametrosLogin = new URLSearchParams(window.location.search);
if (parametrosLogin.get("registro") === "1") {
    document.getElementById("registro-exitoso").textContent = "Cuenta creada. Ahora podés iniciar sesión.";
}

formularioLogin.addEventListener("submit", function(evento) {
    evento.preventDefault();

    var correo = document.getElementById("correo");
    var contrasena = document.getElementById("contrasena");
    var errorCorreo = document.getElementById("error-correo");
    var errorContrasena = document.getElementById("error-contrasena");
    var formularioValido = true;

    document.getElementById("error-formulario").textContent = "";
    errorCorreo.textContent = "";
    errorContrasena.textContent = "";
    correo.classList.remove("campo-error");
    contrasena.classList.remove("campo-error");

    if (correo.value.trim() === "") {
        errorCorreo.textContent = "Ingresá tu correo electrónico.";
        correo.classList.add("campo-error");
        formularioValido = false;
    } else if (!expresionCorreo.test(correo.value.trim())) {
        errorCorreo.textContent = "Ingresá un correo válido.";
        correo.classList.add("campo-error");
        formularioValido = false;
    }

    if (contrasena.value === "") {
        errorContrasena.textContent = "Ingresá tu contraseña.";
        contrasena.classList.add("campo-error");
        formularioValido = false;
    } else if (contrasena.value.length < 6) {
        errorContrasena.textContent = "La contraseña debe tener al menos 6 caracteres.";
        contrasena.classList.add("campo-error");
        formularioValido = false;
    }

    if (formularioValido === true) {
        var boton = formularioLogin.querySelector("button[type='submit']");
        if (boton.disabled === true) {
            return;
        }
        boton.disabled = true;

        fetch("api/login", {
            method: "POST",
            body: new FormData(formularioLogin)
        })
            .then(recibirRespuesta)
            .then(function(datos) {
                boton.disabled = false;
                if (datos.ok === true) {
                    window.location.href = "perfil.html";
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

mostrarContrasena.addEventListener("change", function() {
    var contrasena = document.getElementById("contrasena");

    if (mostrarContrasena.checked === true) {
        contrasena.type = "text";
    } else {
        contrasena.type = "password";
    }
});

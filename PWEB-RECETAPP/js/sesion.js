// Esta función se usa en los fetch para leer la respuesta de Python.
function recibirRespuesta(respuesta) {
    if (respuesta.status === 401) {
        window.location.href = "iniciar-sesion.html";
    }
    if (respuesta.status === 403) {
        window.location.href = "index.html";
    }
    return respuesta.json();
}

function revisarSesion() {
    fetch("/api/sesion")
        .then(recibirRespuesta)
        .then(function(datos) {
            if (datos.ok === false) {
                return;
            }

            var conectados = document.getElementsByClassName("con-sesion");
            var visitantes = document.getElementsByClassName("sin-sesion");
            var administradores = document.getElementsByClassName("solo-admin");
            var i;

            for (i = 0; i < conectados.length; i++) {
                conectados[i].classList.add("oculto");
            }
            for (i = 0; i < visitantes.length; i++) {
                visitantes[i].classList.remove("oculto");
            }
            for (i = 0; i < administradores.length; i++) {
                administradores[i].classList.add("oculto");
            }

            if (datos.usuario !== null) {
                for (i = 0; i < conectados.length; i++) {
                    conectados[i].classList.remove("oculto");
                }
                for (i = 0; i < visitantes.length; i++) {
                    visitantes[i].classList.add("oculto");
                }
                if (datos.usuario.rol === "admin") {
                    for (i = 0; i < administradores.length; i++) {
                        administradores[i].classList.remove("oculto");
                    }
                }
            }

            var paginaPrivada = document.getElementById("pagina-privada");
            var panelAdmin = document.getElementById("panel-admin");
            if (datos.usuario === null && (paginaPrivada !== null || panelAdmin !== null)) {
                window.location.href = "iniciar-sesion.html";
            } else if (panelAdmin !== null && datos.usuario.rol !== "admin") {
                window.location.href = "perfil.html";
            }
        })
        .catch(function() {
            // El diseño puede abrirse sin Python, pero los datos necesitan Flask.
            console.log("Para usar los datos, abrí http://127.0.0.1:5000 con Python y MySQL encendidos.");
        });
}

var botonCerrar = document.getElementById("cerrar-sesion");
if (botonCerrar !== null) {
    botonCerrar.addEventListener("click", function() {
        botonCerrar.disabled = true;
        fetch("/api/cerrar-sesion", {
            method: "POST"
        })
            .then(recibirRespuesta)
            .then(function(datos) {
                botonCerrar.disabled = false;
                if (datos.ok === true) {
                    window.location.href = "index.html";
                } else {
                    alert(datos.mensaje);
                }
            })
            .catch(function() {
                botonCerrar.disabled = false;
                alert("No se pudo cerrar la sesión. Revisá que Python siga funcionando.");
            });
    });
}

revisarSesion();
// Si el navegador recupera una pantalla vieja, se vuelve a pedir la página.
window.addEventListener("pageshow", function(evento) {
    if (evento.persisted === true) {
        window.location.reload();
    }
});

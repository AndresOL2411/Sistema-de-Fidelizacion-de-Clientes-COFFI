/* =========================================
   1. INICIALIZACIÓN DEL FORMULARIO
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    const formulario = document.getElementById(
        "employeeLoginForm"
    );

    const correo = document.getElementById(
        "employeeEmail"
    );

    const contrasena = document.getElementById(
        "employeePassword"
    );

    const botonMostrar = document.getElementById(
        "toggleEmployeePassword"
    );

    const botonIngresar = document.getElementById(
        "employeeLoginButton"
    );

    const mensaje = document.getElementById(
        "employeeLoginMessage"
    );

    let inicioEnProceso = false;


    /* =========================================
       2. MOSTRAR Y OCULTAR CONTRASEÑA
    ========================================= */

    botonMostrar.addEventListener("click", () => {

        const mostrar = contrasena.type === "password";

        contrasena.type = mostrar
            ? "text"
            : "password";

        botonMostrar.textContent = mostrar
            ? "Ocultar"
            : "Mostrar";

        botonMostrar.setAttribute(
            "aria-label",
            mostrar
                ? "Ocultar contraseña"
                : "Mostrar contraseña"
        );

        botonMostrar.setAttribute(
            "aria-pressed",
            String(mostrar)
        );

    });


    /* =========================================
       3. MOSTRAR MENSAJES DEL SISTEMA
    ========================================= */

    function mostrarMensaje(texto, tipo) {

        mensaje.textContent = texto;

        mensaje.className =
            `employee-message ${tipo}`;

        mensaje.hidden = false;

    }


    /* =========================================
       4. PROCESAR EL INICIO DE SESIÓN
    ========================================= */

    formulario.addEventListener("submit", async (evento) => {

        evento.preventDefault();

        // Evitar solicitudes duplicadas.
        if (inicioEnProceso) {
            return;
        }

        const correoIngresado =
            correo.value.trim().toLowerCase();

        const contrasenaIngresada =
            contrasena.value;

        // Comprobar que los campos estén completos.
        if (!correoIngresado || !contrasenaIngresada) {

            mostrarMensaje(
                "Completa todos los campos.",
                "error"
            );

            return;

        }

        inicioEnProceso = true;

        botonIngresar.disabled = true;

        botonIngresar.textContent = "Verificando...";

        mostrarMensaje(
            "Comprobando tus credenciales...",
            "info"
        );

        // Eliminar cualquier sesión anterior de esta pestaña.
        eliminarToken();

        try {

            /* =========================================
               5. AUTENTICACIÓN REAL CON FASTAPI
            ========================================= */

            const respuesta = await solicitarAPI(
                "/api/autenticacion/login",
                "POST",
                {
                    correo: correoIngresado,
                    contrasena: contrasenaIngresada
                }
            );


            /* =========================================
               6. COMPROBAR EL ROL DEL USUARIO
            ========================================= */

            if (respuesta.usuario.rol !== "Empleado") {

                throw new Error(
                    "Este portal es exclusivo para empleados."
                );

            }

            // Guardar el token únicamente si es empleado.
            guardarToken(respuesta.access_token);


            /* =========================================
               7. ACCESO CORRECTO
            ========================================= */

            mostrarMensaje(
                `Bienvenido, ${respuesta.usuario.nombre}.`,
                "success"
            );

            botonIngresar.textContent = "Acceso correcto";

            // Redirigir al panel de empleados.
            setTimeout(() => {

                window.location.replace("dashboard.html");

            }, 1000);


        } catch (error) {

            /* =========================================
               8. CONTROL DE ERRORES
            ========================================= */

            eliminarToken();

            mostrarMensaje(
                error.message || "No fue posible iniciar sesión.",
                "error"
            );

            inicioEnProceso = false;

            botonIngresar.disabled = false;

            botonIngresar.textContent = "Iniciar sesión";

        }

    });

});
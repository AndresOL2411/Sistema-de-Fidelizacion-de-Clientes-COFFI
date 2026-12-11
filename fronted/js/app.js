
// =====================================================
// 1. ESPERAR A QUE CARGUE EL DOCUMENTO
// =====================================================

// DOMContentLoaded espera a que el navegador termine
// de cargar y construir la estructura HTML.

document.addEventListener("DOMContentLoaded", () => {


    // =================================================
    // 2. OBTENER LOS ELEMENTOS DEL HTML
    // =================================================

    // Obtenemos el formulario completo.
    const loginForm = document.getElementById("loginForm");

    // Obtenemos el campo de contraseña.
    const passwordInput = document.getElementById("password");

    // Obtenemos el botón para mostrar u ocultar contraseña.
    const togglePassword = document.getElementById("togglePassword");

    // Obtenemos el espacio donde aparecerán los mensajes.
    const message = document.getElementById("message");


    // =================================================
    // 3. MOSTRAR U OCULTAR LA CONTRASEÑA
    // =================================================

    // Detectamos cuando el usuario presiona el botón.
    togglePassword.addEventListener("click", () => {

        // Revisamos si actualmente la contraseña está oculta.
        const isPassword = passwordInput.type === "password";

        // Si está oculta, la mostramos.
        // Si está visible, volvemos a ocultarla.
        passwordInput.type = isPassword ? "text" : "password";

        // Cambiamos el texto del botón.
        togglePassword.textContent = isPassword ? "Ocultar" : "Mostrar";

        // Actualizamos la descripción accesible del botón.
        togglePassword.setAttribute(
            "aria-label",
            isPassword ? "Ocultar contraseña" : "Mostrar contraseña"
        );

    });


    // =================================================
    // 4. PROCESAR EL ENVÍO DEL FORMULARIO
    // =================================================

    // Detectamos cuando el usuario presiona
    // el botón de iniciar sesión.
    loginForm.addEventListener("submit", async (event) => {

        // Evitamos que el navegador recargue la página.
        event.preventDefault();


        // =============================================
        // 5. OBTENER LOS DATOS DEL USUARIO
        // =============================================

        // Obtenemos la matrícula o correo.
        // trim() elimina espacios al principio y al final.
        const email = document.getElementById("email").value.trim();

        // Obtenemos la contraseña.
        const password = passwordInput.value;


        // =============================================
        // 6. LIMPIAR MENSAJES ANTERIORES
        // =============================================

        // Eliminamos las clases anteriores.
        message.className = "message";

        // Eliminamos el texto anterior.
        message.textContent = "";


        // =============================================
        // 7. VALIDAR LOS CAMPOS
        // =============================================

        // Revisamos si algún campo está vacío.
        if (!email || !password) {

            // Mostramos un mensaje de error.
            message.textContent = "Completa todos los campos.";

            // Aplicamos el estilo de error.
            message.classList.add("error");

            // Detenemos la ejecución.
            return;

        }


        // =============================================
        // 8. INICIO DE SESIÓN REAL CON EL BACKEND
        // =============================================

        // Normalizar el correo o matrícula ingresada.

        let correo = email.toLowerCase();


        // Si el usuario escribe solamente su matrícula,
        // construimos automáticamente su correo institucional.

        if (/^[0-9]{8}$/.test(correo)) {

            correo = `${correo}@aguascalientes.tecnm.mx`;

        }


        // Validar que pertenezca al dominio institucional.

        if (!/^[0-9]{8}@aguascalientes\.tecnm\.mx$/.test(correo)) {

            message.textContent =
                "Introduce una matrícula o correo institucional válido.";

            message.classList.add("error");

            return;

        }


        // Obtener el botón de inicio de sesión.

        const botonLogin = loginForm.querySelector(
            'button[type="submit"]'
        );


        // Desactivar temporalmente el botón para evitar
        // múltiples solicitudes al servidor.

        if (botonLogin) {

            botonLogin.disabled = true;

        }


        // Mostrar un mensaje mientras Python
        // verifica las credenciales.

        message.textContent = "Verificando credenciales...";


        // Eliminar cualquier sesión anterior.

        eliminarToken();


        try {

            // Enviar las credenciales a nuestra API.

            const respuesta = await iniciarSesionAPI(
                correo,
                password
            );


            // Comprobar que el usuario sea estudiante.

            if (respuesta.usuario.rol !== "Estudiante") {

                eliminarToken();

                throw new Error(
                    "Este acceso es exclusivo para estudiantes."
                );

            }


            // Mostrar un mensaje de bienvenida.

            message.textContent =
                `¡Bienvenido a COFFI, ${respuesta.usuario.nombre}!`;

            message.classList.add("success");


            // Limpiar el campo de contraseña.

            passwordInput.value = "";


            // Esperar un momento antes de abrir
            // la pantalla principal del estudiante.

            setTimeout(() => {

                window.location.replace(
                    "pages/dashboard.html"
                );

            }, 1000);


        } catch (error) {

            // Eliminar cualquier sesión incompleta.

            eliminarToken();


            // Mostrar el mensaje de error del backend.

            message.className = "message";

            message.textContent = error.message;

            message.classList.add("error");


            // Habilitar nuevamente el botón.

            if (botonLogin) {

                botonLogin.disabled = false;

            }

        }
    });


    // =================================================
    // 9. RECUPERACIÓN DE CONTRASEÑA
    // =================================================

    // Obtenemos el enlace de recuperar contraseña.
    const forgotPassword = document.getElementById("forgotPassword");


    // Detectamos cuando el usuario presiona el enlace.
    forgotPassword.addEventListener("click", (event) => {

        // Evitamos que el enlace navegue a otra página.
        event.preventDefault();

        // Limpiamos los mensajes anteriores.
        message.className = "message";

        // Mostramos un mensaje informativo.
        message.textContent =
            "La recuperación de contraseña estará disponible próximamente.";

    });

});

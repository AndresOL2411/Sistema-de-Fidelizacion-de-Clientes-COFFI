
/* =========================================
   COFFI - REGISTRO DE ESTUDIANTES
   Instituto Tecnológico de Aguascalientes
========================================= */

// Esperamos a que cargue completamente el HTML
document.addEventListener("DOMContentLoaded", () => {

    // =====================================
    // 1. OBTENER LOS ELEMENTOS DEL FORMULARIO
    // =====================================

    const registerForm = document.getElementById("registerForm");

    const fullName = document.getElementById("fullName");
    const controlNumber = document.getElementById("controlNumber");
    const institutionalEmail = document.getElementById("institutionalEmail");
    const career = document.getElementById("career");

    const password = document.getElementById("password");
    const confirmPassword = document.getElementById("confirmPassword");

    const acceptTerms = document.getElementById("acceptTerms");
    const registerMessage = document.getElementById("registerMessage");


    // =====================================
    // 2. FUNCIÓN PARA MOSTRAR MENSAJES
    // =====================================

    function showMessage(message, type) {

        registerMessage.textContent = message;

        registerMessage.className = "message " + type;

    }


    // =====================================
    // 3. MOSTRAR Y OCULTAR CONTRASEÑAS
    // =====================================

    // Creamos un botón con icono para cada contraseña
    function createPasswordToggle(input) {

        const button = document.createElement("button");

        button.type = "button";
        button.className = "toggle-password";
       button.textContent = "👁";
        button.setAttribute("aria-label", "Mostrar contraseña");

        // Insertamos el botón dentro del contenedor
        input.parentElement.appendChild(button);

        // Acción del botón
        button.addEventListener("click", () => {

            const isHidden = input.type === "password";

            input.type = isHidden ? "text" : "password";

        button.textContent = isHidden ? "🙈" : "👁";

            button.setAttribute(
                "aria-label",
                isHidden ? "Ocultar contraseña" : "Mostrar contraseña"
            );

        });

    }

    // Activamos el control en ambos campos
    createPasswordToggle(password);
    createPasswordToggle(confirmPassword);


    // =====================================
    // 4. VALIDACIÓN DEL FORMULARIO
    // =====================================

    registerForm.addEventListener("submit", async (event) => {
        // Evitamos que el formulario se envíe automáticamente
        event.preventDefault();

        // Limpiamos mensajes anteriores
        registerMessage.textContent = "";
        registerMessage.className = "message";


        // =================================
        // COMPROBAR CAMPOS OBLIGATORIOS
        // =================================

        if (
            !fullName.value.trim() ||
            !controlNumber.value.trim() ||
            !institutionalEmail.value.trim() ||
            !career.value ||
            !password.value ||
            !confirmPassword.value
        ) {

            showMessage(
                "Completa todos los campos del formulario.",
                "error"
            );

            return;

        }


        // =================================
        // VALIDAR NOMBRE
        // =================================

        if (fullName.value.trim().length < 3) {

            showMessage(
                "Escribe tu nombre completo correctamente.",
                "error"
            );

            return;

        }


        // =================================
        // VALIDAR CORREO INSTITUCIONAL
        // =================================

        const email = institutionalEmail.value.trim().toLowerCase();

        // Dominio institucional propuesto
        const emailPattern = /^[a-zA-Z0-9._%+-]+@aguascalientes\.tecnm\.mx$/;

        if (!emailPattern.test(email)) {

            showMessage(
                "Utiliza tu correo institucional del ITA.",
                "error"
            );

            return;

        }


        // =================================
        // VALIDAR NÚMERO DE CONTROL
        // =================================

        const controlPattern = /^\d{8}$/;

        if (!controlPattern.test(controlNumber.value.trim())) {

            showMessage(
                "El número de control debe contener 8 dígitos.",
                "error"
            );

            return;

        }

        // =================================
        // VALIDAR CORRESPONDENCIA ENTRE
        // MATRÍCULA Y CORREO INSTITUCIONAL
        // =================================

        const correoEsperado =
            `${controlNumber.value.trim()}@aguascalientes.tecnm.mx`;

        if (email !== correoEsperado) {

            showMessage(
                "El correo institucional debe corresponder a tu número de control.",
                "error"
            );

            return;

        }

        // =================================
        // VALIDAR CONTRASEÑA
        // =================================

        if (password.value.length < 8) {

            showMessage(
                "La contraseña debe tener al menos 8 caracteres.",
                "error"
            );

            return;

        }


        // =================================
        // COMPROBAR CONTRASEÑAS
        // =================================

        if (password.value !== confirmPassword.value) {

            showMessage(
                "Las contraseñas no coinciden.",
                "error"
            );

            return;

        }


        // =================================
        // COMPROBAR TÉRMINOS
        // =================================

        if (!acceptTerms.checked) {

            showMessage(
                "Debes aceptar los términos y condiciones.",
                "error"
            );

            return;

        }

        // =================================
        // REGISTRO REAL CON EL BACKEND
        // =================================

        // Obtener el botón de registro.

        const botonRegistro = registerForm.querySelector(
            'button[type="submit"]'
        );


        // Desactivar el botón temporalmente para
        // evitar registros duplicados por varios clics.

        if (botonRegistro) {

            botonRegistro.disabled = true;

        }


        // Preparar los datos que recibirá Python.

        const datosEstudiante = {

            nombre: fullName.value.trim(),

            matricula: controlNumber.value.trim(),

            correo: email,

            carrera: career.value,

            contrasena: password.value,

            confirmar_contrasena: confirmPassword.value

        };


        // Mostrar un mensaje durante el registro.

        showMessage(
            "Creando tu cuenta COFFI...",
            "info"
        );


        try {

            // Enviar los datos al backend.

            const respuesta = await registrarEstudianteAPI(
                datosEstudiante
            );


            // Mostrar el mensaje de registro exitoso.

            showMessage(
                `¡Bienvenido a COFFI, ${respuesta.nombre}! Tu cuenta ha sido creada correctamente.`,
                "success"
            );


            // Limpiar todos los campos del formulario.

            registerForm.reset();


            // Volver a ocultar las contraseñas.

            password.type = "password";

            confirmPassword.type = "password";


            // Esperar tres segundos para que el
            // estudiante pueda leer el mensaje.

            setTimeout(() => {

                window.location.replace("../index.html");

            }, 3000);


        } catch (error) {

            // Mostrar el error recibido desde Python.

            showMessage(
                error.message,
                "error"
            );


            // Habilitar nuevamente el botón para
            // que el estudiante pueda corregir sus datos.

            if (botonRegistro) {

                botonRegistro.disabled = false;

            }

        }
        
    });

});

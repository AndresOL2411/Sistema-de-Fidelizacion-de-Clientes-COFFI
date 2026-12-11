
// ==========================================
// PANEL PRINCIPAL DEL EMPLEADO
// ==========================================

// Cuando se cargue la página
document.addEventListener("DOMContentLoaded", function () {

    // ==========================================
    // VERIFICAR SESIÓN
    // ==========================================

    const token = obtenerToken();

    // Si no existe un token, regresar al login
    if (!token) {
        window.location.replace("index.html");
        return;
    }

    // ==========================================
    // CONSULTAR PERFIL DEL EMPLEADO
    // ==========================================

    async function cargarPerfilEmpleado() {

        try {

            const respuesta = await solicitarAPI(
                "/api/empleados/mi-perfil",
                "GET",
                null,
                true
            );

            // Mostrar información del empleado
            document.getElementById("nombreEmpleado").textContent =
                respuesta.nombre;

            document.getElementById("correoEmpleado").textContent =
                respuesta.correo;

            document.getElementById("puestoEmpleado").textContent =
                respuesta.puesto;

            document.getElementById("cafeteriaEmpleado").textContent =
                respuesta.cafeteria;

            document.getElementById("ubicacionEmpleado").textContent =
                respuesta.ubicacion || "No registrada";

        } catch (error) {

            console.error("Error al cargar el perfil:", error);

            alert("No se pudo cargar la información del empleado.");

        }

    }

    // Ejecutar la consulta del perfil
    cargarPerfilEmpleado();


    // ==========================================
    // CERRAR SESIÓN
    // ==========================================

    document.getElementById("cerrarSesion").addEventListener(
        "click",
        function () {

            cerrarSesionAPI();

            window.location.replace("index.html");

        }
    );

});


// ==========================================
// REGISTRAR COMPRA
// ==========================================

document.addEventListener("DOMContentLoaded", function () {

    const botonCompra = document.getElementById(
        "btnRegistrarCompra"
    );

    const contenido = document.getElementById(
        "contenidoOperacion"
    );

    botonCompra.addEventListener("click", function () {

        contenido.innerHTML = `

            <h2>Registrar compra</h2>

            <p>Identifica al estudiante para registrar su compra.</p>

            <form id="formRegistrarCompra"
                  class="pos-form">

                <label for="metodoIdentificacion">
                    Método de identificación
                </label>

                <select id="metodoIdentificacion">
                    <option value="control">Número de control</option>
                    <option value="rfid">Tarjeta RFID</option>
                    <option value="qr">Código QR</option>
                </select>

                <label for="identificadorEstudiante">
                    Identificador del estudiante
                </label>

                <input
                    type="text"
                    id="identificadorEstudiante"
                    placeholder="Ingresa el identificador"
                    required
                >

                <label for="montoCompra">
                    Importe de la compra (MXN)
                </label>

                <input
                    type="number"
                    id="montoCompra"
                    placeholder="0.00"
                    min="0.01"
                    step="0.01"
                    required
                >

                <button type="submit">
                    Confirmar compra
                </button>

                <p id="mensajeCompra"></p>

            </form>

        `;

document.getElementById("formRegistrarCompra")
    .addEventListener("submit", async function (evento) {

        evento.preventDefault();

        // Obtener los datos del formulario.
        const metodo = document.getElementById(
            "metodoIdentificacion"
        ).value;

        const identificador = document.getElementById(
            "identificadorEstudiante"
        ).value.trim();

        const importe = Number(
            document.getElementById("montoCompra").value
        );

        const mensaje = document.getElementById(
            "mensajeCompra"
        );

        const boton = evento.currentTarget.querySelector(
            'button[type="submit"]'
        );

        // Validar el importe.
        if (!Number.isInteger(importe) || importe <= 0) {

            mensaje.style.color = "#b3261e";
            mensaje.textContent =
                "Ingresa un importe entero mayor a cero.";

            return;
        }

        // RFID todavía no está conectado a esta ruta.
        if (metodo === "rfid") {

            mensaje.style.color = "#b3261e";
            mensaje.textContent =
                "La identificación RFID está pendiente.";

            return;
        }

        // Preparar el identificador para Python.
        const codigo = identificador.startsWith("COFFI:")
            ? identificador
            : "COFFI:" + identificador;

        // Evitar registros duplicados por doble clic.
        boton.disabled = true;

        mensaje.style.color = "#795548";
        mensaje.textContent = "Registrando compra...";

        try {

            // Enviar la compra al backend.
            const respuesta = await solicitarAPI(
                "/api/empleados/registrar-compra",
                "POST",
                {
                    identificador: codigo,
                    importe: importe
                },
                true
            );

            // Mostrar el resultado de la compra.
            mensaje.style.color = "#287a46";

            mensaje.textContent =
                "Compra registrada correctamente. " +
                "Estudiante: " + respuesta.estudiante +
                " | Puntos ganados: " +
                respuesta.puntos_ganados +
                " | Puntos disponibles: " +
                respuesta.puntos_disponibles;

            document.getElementById(
                "formRegistrarCompra"
            ).reset();

        } catch (error) {

            mensaje.style.color = "#b3261e";
            mensaje.textContent = error.message;

        } finally {

            boton.disabled = false;

        }

    });

    });

});
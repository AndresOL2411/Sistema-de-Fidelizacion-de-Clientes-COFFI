// =============================================
// SISTEMA COFFI
// COMUNICACIÓN GENERAL CON EL BACKEND
// =============================================


// =============================================
// 1. CONFIGURACIÓN DE LA API
// =============================================

const API_URL = "http://127.0.0.1:8000";

const CLAVE_TOKEN = "coffi_access_token";


// =============================================
// 2. GUARDAR EL TOKEN DE SESIÓN
// =============================================

function guardarToken(token) {

    sessionStorage.setItem(CLAVE_TOKEN, token);

}


// =============================================
// 3. OBTENER EL TOKEN DE SESIÓN
// =============================================

function obtenerToken() {

    return sessionStorage.getItem(CLAVE_TOKEN);

}


// =============================================
// 4. ELIMINAR EL TOKEN DE SESIÓN
// =============================================

function eliminarToken() {

    sessionStorage.removeItem(CLAVE_TOKEN);

}


// =============================================
// 5. REALIZAR SOLICITUDES AL BACKEND
// =============================================

async function solicitarAPI(
    ruta,
    metodo = "GET",
    datos = null,
    requiereSesion = false
) {

    // Preparar las cabeceras de la solicitud.

    const encabezados = {
        "Content-Type": "application/json"
    };


    // Agregar el token cuando la ruta
    // necesite una sesión autenticada.

    if (requiereSesion) {

        const token = obtenerToken();

        if (!token) {

            throw new Error(
                "Debes iniciar sesión."
            );

        }

        encabezados.Authorization = `Bearer ${token}`;

    }


    // Configurar la solicitud.

    const opciones = {
        method: metodo,
        headers: encabezados
    };


    // Agregar los datos cuando sea necesario.

    if (datos !== null) {

        opciones.body = JSON.stringify(datos);

    }


    // Enviar la solicitud a Python.

    let respuesta;

    try {

        respuesta = await fetch(
            `${API_URL}${ruta}`,
            opciones
        );

    } catch (error) {

        throw new Error(
            "No fue posible conectar con el servidor de COFFI."
        );

    }


    // Leer la respuesta del backend.

    const resultado = await respuesta
        .json()
        .catch(() => null);


    // =========================================
    // 6. CONTROLAR ERRORES DE LA API
    // =========================================

    if (!respuesta.ok) {

        // Eliminar sesiones inválidas o expiradas.

        if (
            respuesta.status === 401 &&
            requiereSesion
        ) {

            eliminarToken();

        }


        // Obtener el mensaje enviado por Python.

        let mensaje = "Ocurrió un error en el sistema.";

        if (typeof resultado?.detail === "string") {

            mensaje = resultado.detail;

        } else if (Array.isArray(resultado?.detail)) {

            mensaje = resultado.detail
                .map(error => error.msg)
                .join(". ");

        }

        throw new Error(mensaje);

    }

    return resultado;

}


// =============================================
// 7. INICIAR SESIÓN
// =============================================

async function iniciarSesionAPI(correo, contrasena) {

    const resultado = await solicitarAPI(
        "/api/autenticacion/login",
        "POST",
        {
            correo: correo,
            contrasena: contrasena
        }
    );

    // Guardar el token recibido desde Python.

    guardarToken(resultado.access_token);

    return resultado;

}
// =============================================
// 8. REGISTRAR UN ESTUDIANTE
// =============================================

async function registrarEstudianteAPI(datos) {

    return await solicitarAPI(
        "/api/autenticacion/registro",
        "POST",
        datos
    );

}


// =============================================
// 9. CONSULTAR LA SESIÓN ACTUAL
// =============================================

async function consultarSesionAPI() {

    return await solicitarAPI(
        "/api/autenticacion/sesion",
        "GET",
        null,
        true
    );

}


// =============================================
// 10. CERRAR SESIÓN LOCAL
// =============================================

function cerrarSesionAPI() {

    eliminarToken();

}


// =============================================
// 11. COMPROBAR LA CONEXIÓN CON EL BACKEND
// =============================================

async function probarConexionCOFFI() {

    try {

        const resultado = await solicitarAPI(
            "/api/estado"
        );

        console.log(
            "Conexión exitosa con COFFI."
        );

        console.table(resultado);

        return resultado;

    } catch (error) {

        console.error(error.message);

    }

}
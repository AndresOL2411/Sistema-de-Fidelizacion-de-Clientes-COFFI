// =====================================================
// COFFI - PROTECCIÓN DE SESIONES ESTUDIANTILES
// =====================================================


// =====================================================
// 1. COMPROBAR LA SESIÓN DEL ESTUDIANTE
// =====================================================

async function protegerSesionEstudiante() {

    // Comprobar si existe un token de acceso.

    const token = obtenerToken();

    if (!token) {

        window.location.replace("../index.html");

        return null;

    }


    try {

        // Consultar la sesión directamente con Python.

        const usuario = await consultarSesionAPI();


        // Comprobar que sea un estudiante.

        if (usuario.rol !== "Estudiante") {

            throw new Error("Acceso no autorizado.");

        }


        // Devolver los datos del usuario autenticado.

        return usuario;


    } catch (error) {

        // Eliminar la sesión inválida o expirada.

        eliminarToken();

        window.location.replace("../index.html");

        return null;

    }

}


// =====================================================
// 2. CERRAR SESIÓN Y REGRESAR AL LOGIN
// =====================================================

function salirDeCOFFI() {

    // Eliminar el token almacenado.

    eliminarToken();


    // Regresar a la pantalla de inicio de sesión.

    window.location.replace("../index.html");

}


// =====================================================
// 3. OCULTAR LA PANTALLA DURANTE LA VERIFICACIÓN
// =====================================================

// Evitamos mostrar la interfaz antes de comprobar
// que el estudiante tenga una sesión válida.

document.documentElement.style.visibility = "hidden";


// =====================================================
// 4. VERIFICAR AUTOMÁTICAMENTE LA SESIÓN
// =====================================================

const sesionEstudiante = protegerSesionEstudiante();


// =====================================================
// 5. MOSTRAR LA PANTALLA AUTORIZADA
// =====================================================

document.addEventListener("DOMContentLoaded", async () => {

    const usuario = await sesionEstudiante;

    if (!usuario) {

        return;

    }


    // Mostrar el nombre real del estudiante
    // en el menú lateral.

    const nombreSidebar = document.getElementById(
        "sidebarStudentName"
    );

    if (nombreSidebar) {

        nombreSidebar.textContent = usuario.nombre;

    }


    // Mostrar la interfaz después de validar la sesión.

    document.documentElement.style.visibility = "visible";

});


// =====================================================
// 6. COMPROBAR SESIÓN AL REGRESAR CON EL NAVEGADOR
// =====================================================

window.addEventListener("pageshow", async (evento) => {

    if (evento.persisted) {

        document.documentElement.style.visibility = "hidden";

        const usuario = await protegerSesionEstudiante();

        if (usuario) {

            document.documentElement.style.visibility = "visible";

        }

    }

});
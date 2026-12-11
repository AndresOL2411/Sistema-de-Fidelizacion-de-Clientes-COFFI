/* =========================================
   COFFI - PANEL PRINCIPAL DEL ESTUDIANTE
   Archivo: dashboard.js

   Versión: Conexión real con el backend
   Python, FastAPI y SQL Server
========================================= */




/* =========================================
   2. ELEMENTOS DEL HTML
========================================= */

const totalPoints = document.getElementById("totalPoints");

const currentStreak = document.getElementById("currentStreak");

const totalPurchases = document.getElementById("totalPurchases");

const streakIcon = document.getElementById("streakIcon");


/* =========================================
   3. ACTUALIZAR LOS DATOS DEL PANEL
========================================= */

function actualizarPanel(datos) {

    // Actualizar puntos
    if (totalPoints) {
        totalPoints.textContent = Number(datos.puntos)
            .toLocaleString("es-MX", {
                maximumFractionDigits: 3
            });
    }

    // Actualizar días de racha
    if (currentStreak) {

        currentStreak.textContent =
            `${datos.racha} ${datos.racha === 1 ? "día" : "días"}`;

    }

    // Actualizar compras
    if (totalPurchases) {
        totalPurchases.textContent = datos.compras;
    }

    // Actualizar icono de la racha
    actualizarIconoRacha(datos.racha);
}


/* =========================================
   4. CAMBIAR ESTADO DE LA TAZA
========================================= */

function actualizarIconoRacha(dias) {

    if (!streakIcon) return;

    if (dias > 0) {

        // Racha activa: taza caliente
        streakIcon.classList.remove("cold");
        streakIcon.classList.add("hot");

        streakIcon.setAttribute(
            "aria-label",
            "Taza caliente: racha activa"
        );

    } else {

        // Sin racha: taza fría
        streakIcon.classList.remove("hot");
        streakIcon.classList.add("cold");

        streakIcon.setAttribute(
            "aria-label",
            "Taza fría: sin racha activa"
        );
    }
}

/* =========================================
   5. CONSULTAR DATOS REALES DEL ESTUDIANTE
========================================= */

async function cargarDashboard() {

    // Esperar a que se valide la sesión.

    const usuario = await sesionEstudiante;

    if (!usuario) {

        return;

    }

    try {

        // Consultar la información desde Python.

        const resultado = await solicitarAPI(
            "/api/estudiantes/dashboard",
            "GET",
            null,
            true
        );


        // Adaptar los datos recibidos al diseño
        // que ya tenemos en nuestro dashboard.

        const datos = {

            puntos: Number(resultado.puntos),

            racha: resultado.racha_actual,

            compras: resultado.total_compras

        };


        // Actualizar las tarjetas del dashboard.

        actualizarPanel(datos);


        // Mostrar el nombre real del estudiante.

        const nombreSidebar = document.getElementById(
            "sidebarStudentName"
        );

        if (nombreSidebar) {

            nombreSidebar.textContent = resultado.nombre;

        }

    } catch (error) {

        // Si la sesión expiró, regresar al login.

        if (!obtenerToken()) {

            salirDeCOFFI();

            return;

        }


        // Informar si no se pudieron obtener los datos.

        console.error(error.message);

        if (totalPoints) totalPoints.textContent = "—";

        if (currentStreak) currentStreak.textContent = "—";

        if (totalPurchases) totalPurchases.textContent = "—";

        alert("No fue posible cargar los datos del estudiante.");

    }

}


/* =========================================
   6. INICIALIZAR EL DASHBOARD
========================================= */

document.addEventListener("DOMContentLoaded", async () => {

    await cargarDashboard();

});

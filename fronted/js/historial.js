
/* =========================================
   COFFI - HISTORIAL DE COMPRAS
   Archivo: historial.js

   Versión: Conexión real con el backend
   Python, FastAPI y SQL Server
========================================= */

let compras = [];

/* =========================================
   2. ELEMENTOS DEL HTML
========================================= */

const historyTotalPurchases =
    document.getElementById("historyTotalPurchases");

const historyTotalPoints =
    document.getElementById("historyTotalPoints");

const lastPurchase =
    document.getElementById("lastPurchase");

const purchaseList =
    document.getElementById("purchaseList");

const emptyHistory =
    document.getElementById("emptyHistory");

const purchaseFilter =
    document.getElementById("purchaseFilter");


/* =========================================
   3. FORMATEAR FECHAS
========================================= */

function formatearFecha(fecha) {

    return new Date(fecha).toLocaleDateString("es-MX", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });

}


/* =========================================
   4. ACTUALIZAR TARJETAS DE INFORMACIÓN
========================================= */

function actualizarResumen() {

    // Total de compras realizadas.

    historyTotalPurchases.textContent = compras.length;

    // Sumar los puntos obtenidos.

    const puntosTotales = compras.reduce(
        (total, compra) => total + compra.puntos,
        0
    );

    historyTotalPoints.textContent =
        puntosTotales.toLocaleString("es-MX", {
            maximumFractionDigits: 3
        });

    // Mostrar la fecha de la última compra.

    if (compras.length > 0) {

        const ultimaCompra = [...compras].sort(
            (a, b) => new Date(b.fecha) - new Date(a.fecha)
        )[0];

        lastPurchase.textContent =
            formatearFecha(ultimaCompra.fecha);

    } else {

        lastPurchase.textContent = "Sin compras";

    }

}


/* =========================================
   5. MOSTRAR LAS COMPRAS
========================================= */

function mostrarCompras(lista) {

    // Limpiar el contenido anterior.

    purchaseList.replaceChildren();

    // Comprobar si existen compras.

    if (lista.length === 0) {

        emptyHistory.hidden = false;

        const titulo = emptyHistory.querySelector("h3");
        const descripcion = emptyHistory.querySelector("p");

        if (compras.length === 0) {

            titulo.textContent =
                "¡Aquí aparecerán tus compras!";

            descripcion.textContent =
                "Cuando realices compras en las cafeterías participantes, podrás consultar aquí tu actividad.";

        } else {

            titulo.textContent =
                "No hay compras en este periodo";

            descripcion.textContent =
                "Selecciona otro filtro para consultar tus compras.";

        }

        return;

    }

    emptyHistory.hidden = true;

    // Ordenar de la compra más reciente a la más antigua.

    const comprasOrdenadas = [...lista].sort(
        (a, b) => new Date(b.fecha) - new Date(a.fecha)
    );

    // Crear una tarjeta por cada compra.

    comprasOrdenadas.forEach(compra => {

        const tarjeta = document.createElement("article");

        tarjeta.className = "purchase-item";

        tarjeta.innerHTML = `
            <div class="purchase-information">

                <div class="purchase-icon">
                    ☕
                </div>

                <div class="purchase-details">
                    <h3></h3>
                    <p class="purchase-cafeteria"></p>
                    <p class="purchase-date"></p>
                </div>

            </div>

            <div class="purchase-reward">
                <h3></h3>
                <p></p>
            </div>
        `;

        // Insertar los datos de forma segura.

        tarjeta.querySelector(".purchase-reward h3")
            .textContent = `+${compra.puntos.toLocaleString("es-MX", {
                maximumFractionDigits: 3
            })} puntos`;

        tarjeta.querySelector(".purchase-cafeteria")
            .textContent = compra.cafeteria;

        tarjeta.querySelector(".purchase-date")
            .textContent = formatearFecha(compra.fecha);

        tarjeta.querySelector(".purchase-reward h3")
            .textContent = `+${compra.puntos} puntos`;

        tarjeta.querySelector(".purchase-reward p")
            .textContent = compra.total.toLocaleString("es-MX", {
                style: "currency",
                currency: "MXN"
            }) + " MXN";

        purchaseList.appendChild(tarjeta);

    });

}


/* =========================================
   6. FILTRAR COMPRAS POR FECHA
========================================= */

function filtrarCompras() {

    const filtro = purchaseFilter.value;

    const hoy = new Date();

    const inicioHoy = new Date(hoy);
    inicioHoy.setHours(0, 0, 0, 0);

    // La semana comienza el lunes.

    const inicioSemana = new Date(inicioHoy);

    const diasDesdeLunes = (hoy.getDay() + 6) % 7;

    inicioSemana.setDate(
        inicioSemana.getDate() - diasDesdeLunes
    );

    const inicioMes = new Date(
        hoy.getFullYear(),
        hoy.getMonth(),
        1
    );

    let resultado = compras.filter(compra => {

        const fechaCompra = new Date(compra.fecha);

        switch (filtro) {

            case "today":

                return fechaCompra >= inicioHoy &&
                       fechaCompra <= hoy;

            case "week":

                return fechaCompra >= inicioSemana &&
                       fechaCompra <= hoy;

            case "month":

                return fechaCompra >= inicioMes &&
                       fechaCompra <= hoy;

            default:

                return true;

        }

    });

    mostrarCompras(resultado);

}

/* =========================================
   7. CONSULTAR COMPRAS REALES
========================================= */

async function cargarHistorial() {

    // Esperar a que Python valide la sesión.

    const usuario = await sesionEstudiante;

    if (!usuario) {

        return;

    }

    try {

        // Solicitar el historial del estudiante.

        const resultado = await solicitarAPI(
            "/api/estudiantes/historial",
            "GET",
            null,
            true
        );


        // Adaptar los datos de SQL Server
        // a nuestras tarjetas de compras.

        compras = resultado.compras.map(compra => ({

            id: compra.compra_id,

            producto: `Compra #${compra.compra_id}`,

            cafeteria: compra.cafeteria,

            fecha: compra.fecha,

            total: Number(compra.importe),

            puntos: Number(compra.puntos),

            metodo: compra.metodo_identificacion

        }));


        // Actualizar las tarjetas de información.

        actualizarResumen();


        // Mostrar las compras según el filtro.

        filtrarCompras();

    } catch (error) {

        // Regresar al login si la sesión expiró.

        if (!obtenerToken()) {

            salirDeCOFFI();

            return;

        }


        // Mostrar un error de conexión.

        console.error(error.message);

        historyTotalPurchases.textContent = "—";

        historyTotalPoints.textContent = "—";

        lastPurchase.textContent = "—";

        purchaseList.replaceChildren();

        emptyHistory.hidden = false;

        emptyHistory.querySelector("h3").textContent =
            "No fue posible cargar el historial";

        emptyHistory.querySelector("p").textContent =
            "Comprueba la conexión con el servidor.";

    }

}


/* =========================================
   8. INICIALIZAR EL HISTORIAL
========================================= */

document.addEventListener("DOMContentLoaded", async () => {

    // Cargar las compras reales.

    await cargarHistorial();


    // Activar el filtro de fechas.

    purchaseFilter.addEventListener(
        "change",
        filtrarCompras
    );

});

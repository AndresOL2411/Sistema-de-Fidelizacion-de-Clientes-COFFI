
/* =========================================
   COFFI - FUNCIONAMIENTO DE RECOMPENSAS
========================================= */


/* =========================================
   1. DATOS INICIALES DEL ESTUDIANTE
========================================= */

// Saldo inicial de puntos disponibles.
let puntosDisponibles = 0;

// Historial de recompensas canjeadas.
let canjes = [];


/* =========================================
   2. CATÁLOGO DE RECOMPENSAS
========================================= */

// Recompensas obtenidas desde SQL Server.

let recompensas = [];


// Asignar un icono visual a cada recompensa.

function obtenerIconoRecompensa(nombre) {

    const texto = nombre.toLowerCase();

    if (texto.includes("croissant")) return "🥐";

    if (texto.includes("chocolate")) return "🍫";

    if (texto.includes("frapp")) return "🧋";

    if (texto.includes("café")) return "☕";

    return "🎁";

}


// Adaptar los canjes recibidos desde Python.

function adaptarCanje(canje) {

    return {

        id: canje.canje_id,

        nombre: canje.nombre,

        cafeteria: canje.cafeteria,

        puntos: Number(canje.puntos),

        icono: obtenerIconoRecompensa(canje.nombre),

        fecha: canje.fecha,

        codigo: canje.codigo_canje,

        estado: canje.estado

    };

}
/* =========================================
   3. ELEMENTOS DEL HTML
========================================= */

const availablePoints =
    document.getElementById("availablePoints");

const rewardsList =
    document.getElementById("rewardsList");

const emptyRewards =
    document.getElementById("emptyRewards");

const cafeteriaFilter =
    document.getElementById("cafeteriaFilter");

const redemptionList =
    document.getElementById("redemptionList");

const emptyRedemptions =
    document.getElementById("emptyRedemptions");

// =========================================
// ELEMENTOS DE LAS VENTANAS PERSONALIZADAS
// =========================================

// Ventanas de confirmación y celebración

const confirmRewardModal =
    document.getElementById("confirmRewardModal");

const successRewardModal =
    document.getElementById("successRewardModal");

// Información de la recompensa seleccionada

const confirmRewardIcon =
    document.getElementById("confirmRewardIcon");

const confirmRewardName =
    document.getElementById("confirmRewardName");

const confirmRewardCafeteria =
    document.getElementById("confirmRewardCafeteria");

// Información del saldo

const confirmCurrentPoints =
    document.getElementById("confirmCurrentPoints");

const confirmRewardCost =
    document.getElementById("confirmRewardCost");

const confirmRemainingPoints =
    document.getElementById("confirmRemainingPoints");

// Botones de confirmación

const closeConfirmModal =
    document.getElementById("closeConfirmModal");

const confirmRedeemButton =
    document.getElementById("confirmRedeemButton");

const cancelRedeemButton =
    document.getElementById("cancelRedeemButton");

// Elementos de la animación de transformación

const pointsTransformation =
    document.getElementById("pointsTransformation");

const transformationProduct =
    document.getElementById("transformationProduct");

const modalProcessingMessage =
    document.getElementById("modalProcessingMessage");

// Información de la ventana de éxito

const successRewardIcon =
    document.getElementById("successRewardIcon");

const successRewardName =
    document.getElementById("successRewardName");

const successRewardCafeteria =
    document.getElementById("successRewardCafeteria");

const successRemainingPoints =
    document.getElementById("successRemainingPoints");

const finishRedeemButton =
    document.getElementById("finishRedeemButton");

// =========================================
// CONTROL DEL PROCESO DE CANJE
// =========================================

// Guarda temporalmente la recompensa seleccionada.

let recompensaSeleccionada = null;

// Evita que se realicen dos canjes simultáneamente.

let canjeEnProceso = false;

// Guarda el botón que abrió la ventana.

let botonCanjeAnterior = null;

/* =========================================
   4. FORMATO DE LOS PUNTOS
========================================= */

// Mostrar hasta tres posiciones decimales.
// Evita mostrar ceros innecesarios.

function formatearPuntos(puntos) {

    return puntos.toLocaleString("es-MX", {
        maximumFractionDigits: 3
    });

}


/* =========================================
   5. ACTUALIZAR SALDO DISPONIBLE
========================================= */

function actualizarSaldo() {

    availablePoints.textContent =
        formatearPuntos(puntosDisponibles);

}


/* =========================================
   6. MOSTRAR LAS RECOMPENSAS
========================================= */

function mostrarRecompensas(lista) {

    // Limpiar las tarjetas anteriores.
    rewardsList.replaceChildren();

    // Comprobar si existen recompensas.
    emptyRewards.hidden = lista.length > 0;

    lista.forEach(recompensa => {

        // Comprobar si el estudiante tiene puntos suficientes.
        const disponible =
            puntosDisponibles >= recompensa.puntos;

        // Calcular los puntos que faltan.
        const puntosFaltantes = Math.max(
            0,
            recompensa.puntos - puntosDisponibles
        );

        // Calcular el porcentaje de progreso.
        const progreso = Math.min(
            100,
            (puntosDisponibles / recompensa.puntos) * 100
        );

        // Crear la tarjeta.
        const tarjeta = document.createElement("article");

        tarjeta.className = "reward-card";

        // Agregar el estilo de recompensa disponible.
        if (disponible) {
            tarjeta.classList.add("available");
        }

        // Estructura de la tarjeta.
        tarjeta.innerHTML = `

            <div class="reward-image">

                <span class="reward-emoji"></span>

                <span class="reward-cafeteria"></span>

            </div>

            <div class="reward-content">

                <h3></h3>

                <p class="reward-description"></p>

                <div class="reward-cost">

                    <div class="stat-icon bean-icon">
                        <span class="bean-art"></span>
                    </div>

                    <strong></strong>

                    <span>puntos</span>

                </div>

                <div class="reward-progress">

                    <div class="progress-information">

                        <span>Tu progreso</span>

                        <span class="progress-percentage"></span>

                    </div>

                    <div class="progress-track">

                        <div class="progress-fill"></div>

                    </div>

                    <p class="reward-missing-points"></p>

                </div>

                <button class="redeem-button" type="button">

                    Canjear recompensa

                </button>

            </div>

        `;

        // Colocar la información de la recompensa.

        tarjeta.querySelector(".reward-emoji")
            .textContent = recompensa.icono;

        tarjeta.querySelector(".reward-cafeteria")
            .textContent = recompensa.cafeteria;

        tarjeta.querySelector(".reward-content h3")
            .textContent = recompensa.nombre;

        tarjeta.querySelector(".reward-description")
            .textContent = recompensa.descripcion;

        tarjeta.querySelector(".reward-cost strong")
            .textContent = formatearPuntos(recompensa.puntos);


        /* -----------------------------------------
           Imagen real del producto, si existe.
        ----------------------------------------- */

        if (recompensa.imagen) {

            const imagen = document.createElement("img");

            imagen.src = recompensa.imagen;

            imagen.alt = recompensa.nombre;

            // Conservar el icono si la imagen no carga.
            imagen.addEventListener("load", function () {

                tarjeta.querySelector(".reward-emoji")
                    .hidden = true;

            });

            imagen.addEventListener("error", function () {

                imagen.remove();

            });

            tarjeta.querySelector(".reward-image")
                .prepend(imagen);

        }


        /* -----------------------------------------
           Actualizar la barra de progreso.
        ----------------------------------------- */

        tarjeta.querySelector(".progress-fill")
            .style.width = `${progreso}%`;

        tarjeta.querySelector(".progress-percentage")
            .textContent = `${Math.floor(progreso)}%`;


        /* -----------------------------------------
           Mensaje de disponibilidad.
        ----------------------------------------- */

        const mensaje =
            tarjeta.querySelector(".reward-missing-points");

        if (disponible) {

            mensaje.textContent =
                "¡Recompensa disponible!";

        } else {

            mensaje.textContent =
                `Te faltan ${formatearPuntos(puntosFaltantes)} puntos`;

        }


        /* -----------------------------------------
           Funcionamiento del botón de canje.
        ----------------------------------------- */

        const boton =
            tarjeta.querySelector(".redeem-button");

        boton.disabled = !disponible;

        if (!disponible) {

            boton.textContent = "Puntos insuficientes";

        }

        boton.addEventListener("click", function () {

            canjearRecompensa(recompensa.id);

        });

        // Agregar la tarjeta al catálogo.
        rewardsList.appendChild(tarjeta);

    });

}


/* =========================================
   7. FILTRAR POR CAFETERÍA
========================================= */

function filtrarRecompensas() {

    const filtro = cafeteriaFilter.value;

    if (filtro === "all") {

        mostrarRecompensas(recompensas);

    } else {

        const resultado = recompensas.filter(recompensa =>

            recompensa.cafeteriaId === filtro

        );

        mostrarRecompensas(resultado);

    }

}


/* =========================================
   8. CANJEAR UNA RECOMPENSA
========================================= */


/* =========================================
   8. CANJEAR UNA RECOMPENSA
========================================= */

// Calcula el saldo conservando hasta tres
// decimales y evitando errores de precisión.

function calcularSaldoRestante(saldo, costo) {

    return (
        Math.round(saldo * 1000) -
        Math.round(costo * 1000)
    ) / 1000;

}


/* =========================================
   8.1 ABRIR VENTANA DE CONFIRMACIÓN
========================================= */

function canjearRecompensa(id) {

    // Evitar abrir ventanas durante otro canje.

    if (
        canjeEnProceso ||
        confirmRewardModal.open ||
        successRewardModal.open
    ) {
        return;
    }


    // Buscar la recompensa seleccionada.

    const recompensa = recompensas.find(
        item => item.id === id
    );

    if (!recompensa) {
        return;
    }


    // Comprobar que existan suficientes puntos.

    if (puntosDisponibles < recompensa.puntos) {

        actualizarPantalla();

        return;

    }


    // Guardar la recompensa seleccionada.

    recompensaSeleccionada = recompensa;

    botonCanjeAnterior = document.activeElement;


    // Calcular el saldo que quedaría después del canje.

    const saldoRestante = calcularSaldoRestante(
        puntosDisponibles,
        recompensa.puntos
    );


    // Mostrar los datos del producto.

    confirmRewardIcon.textContent =
        recompensa.icono;

    confirmRewardName.textContent =
        recompensa.nombre;

    confirmRewardCafeteria.textContent =
        recompensa.cafeteria;


    // Mostrar el saldo actual.

    confirmCurrentPoints.textContent =
        `${formatearPuntos(puntosDisponibles)} puntos`;


    // Mostrar el costo de la recompensa.

    confirmRewardCost.textContent =
        `−${formatearPuntos(recompensa.puntos)} puntos`;


    // Mostrar el saldo restante.

    confirmRemainingPoints.textContent =
        `${formatearPuntos(saldoRestante)} puntos`;


    // Preparar el producto de la animación.

    transformationProduct.textContent =
        recompensa.icono;


    // Restablecer el estado de la ventana.

    pointsTransformation.hidden = true;

    modalProcessingMessage.hidden = true;

    modalProcessingMessage.textContent =
        "¡Estamos preparando tu recompensa!";

    confirmRedeemButton.disabled = false;

    cancelRedeemButton.disabled = false;

    closeConfirmModal.disabled = false;

    confirmRedeemButton.textContent =
        "¡Quiero mi recompensa!";


    // Abrir la ventana personalizada.

    confirmRewardModal.showModal();


    // Colocar el enfoque en la opción de cancelar
    // para evitar confirmaciones accidentales.

    cancelRedeemButton.focus();

}


/* =========================================
   8.2 CANCELAR EL CANJE
========================================= */

function cancelarCanje() {

    // No permitir cerrar durante el procesamiento.

    if (canjeEnProceso) {
        return;
    }


    // Eliminar la selección temporal.

    recompensaSeleccionada = null;


    // Ocultar las animaciones.

    pointsTransformation.hidden = true;

    modalProcessingMessage.hidden = true;


    // Cerrar la ventana.

    if (confirmRewardModal.open) {

        confirmRewardModal.close();

    }


    // Regresar el enfoque al botón original.

    restaurarEnfoqueCanje();

}


/* =========================================
   8.3 CONFIRMAR EL CANJE REAL
========================================= */

async function confirmarCanje() {

    // Evitar confirmaciones duplicadas.

    if (
        canjeEnProceso ||
        !recompensaSeleccionada ||
        !confirmRewardModal.open
    ) {
        return;
    }


    const recompensa = recompensaSeleccionada;


    // Comprobar el saldo mostrado.

    if (puntosDisponibles < recompensa.puntos) {

        modalProcessingMessage.textContent =
            "No tienes suficientes puntos.";

        modalProcessingMessage.hidden = false;

        confirmRedeemButton.disabled = true;

        return;

    }


    // Bloquear los botones durante el canje.

    canjeEnProceso = true;

    confirmRedeemButton.disabled = true;

    cancelRedeemButton.disabled = true;

    closeConfirmModal.disabled = true;

    confirmRedeemButton.textContent =
        "Preparando recompensa...";

    pointsTransformation.hidden = false;

    modalProcessingMessage.hidden = false;

    modalProcessingMessage.textContent =
        "¡Estamos preparando tu recompensa!";


    try {

        // =================================
        // REGISTRAR EL CANJE EN SQL SERVER
        // =================================

        const resultado = await solicitarAPI(

            "/api/estudiantes/canjes",

            "POST",

            {
                recompensa_id: recompensa.id
            },

            true

        );


        // Obtener el nuevo saldo real.

        puntosDisponibles =
            Number(resultado.puntos_disponibles);


        // Agregar el canje registrado por Python.

        canjes.unshift(
            adaptarCanje(resultado.canje)
        );


        // =================================
        // CONSERVAR NUESTRA ANIMACIÓN
        // =================================

        const reducirMovimiento = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;


        await new Promise(resolve => {

            setTimeout(
                resolve,
                reducirMovimiento ? 0 : 1100
            );

        });


        // Actualizar saldo, catálogo e historial.

        actualizarPantalla();


        // =================================
        // PREPARAR LA CELEBRACIÓN
        // =================================

        successRewardIcon.textContent =
            recompensa.icono;

        successRewardName.textContent =
            recompensa.nombre;

        successRewardCafeteria.textContent =
            recompensa.cafeteria;

        successRemainingPoints.textContent =
            `${formatearPuntos(puntosDisponibles)} puntos`;


        // Cerrar la confirmación.

        confirmRewardModal.close();

        pointsTransformation.hidden = true;

        modalProcessingMessage.hidden = true;

        recompensaSeleccionada = null;


        // Mostrar nuestra celebración.

        successRewardModal.showModal();

        finishRedeemButton.focus();


        console.log(
            "Canje registrado correctamente en COFFI."
        );

    } catch (error) {

        // Comprobar si expiró la sesión.

        if (!obtenerToken()) {

            salirDeCOFFI();

            return;

        }


        // Mostrar el error devuelto por Python.

        pointsTransformation.hidden = true;

        modalProcessingMessage.hidden = false;

        modalProcessingMessage.textContent =
            error.message +
            " Consulta tu historial antes de volver a intentarlo.";

        confirmRedeemButton.textContent =
            "Canje no confirmado";

        confirmRedeemButton.disabled = true;

        cancelRedeemButton.disabled = false;

        closeConfirmModal.disabled = false;

        console.error(error.message);


        // Consultar nuevamente el estado real.

        await cargarRecompensas();

    } finally {

        canjeEnProceso = false;

    }

}

/* =========================================
   8.4 CERRAR VENTANA DE CELEBRACIÓN
========================================= */

function finalizarCanje() {

    if (successRewardModal.open) {

        successRewardModal.close();

    }

    restaurarEnfoqueCanje();

}


/* =========================================
   8.5 RESTAURAR EL ENFOQUE DEL TECLADO
========================================= */

function restaurarEnfoqueCanje() {

    // Regresar al botón original si todavía existe.

    if (
        botonCanjeAnterior &&
        botonCanjeAnterior.isConnected &&
        !botonCanjeAnterior.disabled
    ) {

        botonCanjeAnterior.focus();

    } else {

        // Si el catálogo fue actualizado,
        // enfocar el filtro de cafeterías.

        cafeteriaFilter.focus();

    }

    botonCanjeAnterior = null;

}


/* =========================================
   9. MOSTRAR HISTORIAL DE CANJES
========================================= */

function mostrarCanjes() {

    redemptionList.replaceChildren();

    // Mostrar el mensaje vacío si no existen canjes.
    emptyRedemptions.hidden = canjes.length > 0;

    canjes.forEach(canje => {

        const tarjeta = document.createElement("article");

        tarjeta.className = "redemption-item";

        tarjeta.innerHTML = `

            <div class="redemption-information">

                <div class="redemption-icon"></div>

                <div class="redemption-details">

                    <h3></h3>

                    <p class="redemption-cafeteria"></p>

                    <p class="redemption-date"></p>

                </div>

            </div>

            <div class="redemption-points">

                <h3></h3>

                <p class="redemption-status"></p>
                <p class="redemption-code"></p>

            </div>

        `;

        // Formatear la fecha del canje.
        const fecha = new Date(canje.fecha)
            .toLocaleDateString("es-MX", {

                day: "numeric",
                month: "short",
                year: "numeric"

            });

        // Colocar los datos del canje.

        tarjeta.querySelector(".redemption-icon")
            .textContent = canje.icono;

        tarjeta.querySelector(".redemption-details h3")
            .textContent = canje.nombre;

        tarjeta.querySelector(".redemption-cafeteria")
            .textContent = canje.cafeteria;

        tarjeta.querySelector(".redemption-date")
            .textContent = fecha;

        tarjeta.querySelector(".redemption-points h3")
            .textContent = `-${formatearPuntos(canje.puntos)} puntos`;

// Mostrar el estado real del canje.

tarjeta.querySelector(".redemption-status")
    .textContent = canje.estado;


// Mostrar el código de los canjes pendientes.

const codigoCanje = tarjeta.querySelector(
    ".redemption-code"
);

if (canje.estado === "Pendiente") {

    codigoCanje.textContent =
        `Código: ${canje.codigo}`;

    codigoCanje.style.overflowWrap = "anywhere";

    codigoCanje.style.fontSize = "12px";

} else {

    codigoCanje.hidden = true;

}

        redemptionList.appendChild(tarjeta);

    });

}


/* =========================================
   10. ACTUALIZAR TODA LA PANTALLA
========================================= */

function actualizarPantalla() {

    actualizarSaldo();

    filtrarRecompensas();

    mostrarCanjes();

}


/* =========================================
   11. CONSULTAR RECOMPENSAS Y CANJES REALES
========================================= */

async function cargarRecompensas() {

    // Esperar la validación de la sesión.

    const usuario = await sesionEstudiante;

    if (!usuario) {

        return;

    }


    try {

        // Consultar catálogo e historial.

        const [catalogo, historial] =
            await Promise.all([

                solicitarAPI(
                    "/api/estudiantes/recompensas",
                    "GET",
                    null,
                    true
                ),

                solicitarAPI(
                    "/api/estudiantes/canjes",
                    "GET",
                    null,
                    true
                )

            ]);


        // Obtener el saldo real.

        puntosDisponibles =
            Number(catalogo.puntos_disponibles);


        // Adaptar el catálogo al diseño existente.

        recompensas = catalogo.recompensas.map(
            recompensa => ({

                id: recompensa.recompensa_id,

                nombre: recompensa.nombre,

                descripcion:
                    recompensa.descripcion || "",

                puntos: Number(recompensa.puntos),

                cafeteria: recompensa.cafeteria,

                cafeteriaId:
                    `ita${recompensa.cafeteria_id}`,

                icono: obtenerIconoRecompensa(
                    recompensa.nombre
                ),

                imagen: recompensa.imagen || ""

            })
        );


        // Obtener el historial real.

        canjes = historial.canjes.map(
            adaptarCanje
        );


        // Actualizar toda la pantalla.

        actualizarPantalla();

    } catch (error) {

        if (!obtenerToken()) {

            salirDeCOFFI();

            return;

        }


        // Evitar mostrar información incorrecta.

        recompensas = [];

        canjes = [];

        rewardsList.replaceChildren();

        redemptionList.replaceChildren();

        availablePoints.textContent = "—";

        emptyRewards.hidden = true;

        emptyRedemptions.hidden = true;

        console.error(error.message);

        alert(
            "No fue posible cargar las recompensas."
        );

    }

}

/* =========================================
   13. INICIALIZAR LA PANTALLA
========================================= */

document.addEventListener(
    "DOMContentLoaded",
    async function () {

        // Cargar los datos reales del estudiante.

        await cargarRecompensas();


        // =================================
        // FILTRO DE CAFETERÍAS
        // =================================

        cafeteriaFilter.addEventListener(
            "change",
            filtrarRecompensas
        );


        // =================================
        // BOTONES DE CONFIRMACIÓN
        // =================================

        confirmRedeemButton.addEventListener(
            "click",
            confirmarCanje
        );


        // Botón "Quizá después".

        cancelRedeemButton.addEventListener(
            "click",
            cancelarCanje
        );


        // Botón X de la ventana.

        closeConfirmModal.addEventListener(
            "click",
            cancelarCanje
        );


        // =================================
        // BOTÓN DE CELEBRACIÓN
        // =================================

        finishRedeemButton.addEventListener(
            "click",
            finalizarCanje
        );


        // =================================
        // CONTROL DE LA TECLA ESCAPE
        // =================================

        confirmRewardModal.addEventListener(
            "cancel",
            function (evento) {

                evento.preventDefault();

                if (!canjeEnProceso) {

                    cancelarCanje();

                }

            }
        );


        // Permitir cerrar la celebración
        // mediante la tecla Escape.

        successRewardModal.addEventListener(
            "cancel",
            function (evento) {

                evento.preventDefault();

                finalizarCanje();

            }
        );

    }
);


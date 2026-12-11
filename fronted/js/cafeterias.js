
/* =========================================
   COFFI - PANTALLA DE CAFETERÍAS
   Funcionalidades y datos de demostración
========================================= */


/* =========================================
   1. CATÁLOGO DE CAFETERÍAS

   Por ahora utilizaremos datos simulados.
   Posteriormente estos datos se obtendrán
   desde el backend y la base de datos.
========================================= */

const cafeterias = [

    {
        id: "ita1",

        nombre: "Cafetería ITA 1",

        ubicacion: "Instituto Tecnológico de Aguascalientes",

        direccion: "Interior del campus ITA",

        horario: "7:00 a 17:00 horas",

        diasServicio: "Lunes a viernes",

        estado: "open",

        imagen: "",

        icono: "☕",

        aceptaRFID: true,

        aceptaQR: true,

        productos: [

            {
                id: 1,
                nombre: "Café americano",
                descripcion: "Café caliente recién preparado.",
                categoria: "bebidas",
                precio: 30,
                icono: "☕",
                imagen: ""
            },

            {
                id: 2,
                nombre: "Chocolate caliente",
                descripcion: "Una bebida dulce y reconfortante.",
                categoria: "bebidas",
                precio: 45,
                icono: "🍫",
                imagen: ""
            },

            {
                id: 3,
                nombre: "Sándwich",
                descripcion: "Ideal para disfrutar entre clases.",
                categoria: "alimentos",
                precio: 50,
                icono: "🥪",
                imagen: ""
            },

            {
                id: 4,
                nombre: "Galleta",
                descripcion: "El complemento perfecto para tu café.",
                categoria: "postres",
                precio: 20,
                icono: "🍪",
                imagen: ""
            }

        ],

        recompensas: [

            {
                id: 1,
                nombre: "Café americano",
                descripcion: "Disfruta de un delicioso café americano.",
                puntos: 30,
                icono: "☕"
            },

            {
                id: 3,
                nombre: "Chocolate caliente",
                descripcion: "Una bebida dulce para disfrutar tu día.",
                puntos: 50,
                icono: "🍫"
            }

        ]

    },


    {
        id: "ita2",

        nombre: "Cafetería ITA 2",

        ubicacion: "Instituto Tecnológico de Aguascalientes",

        direccion: "Interior del campus ITA",

        horario: "7:00 a 15:00 horas",

        diasServicio: "Lunes a viernes",

        estado: "closed",

        imagen: "",

        icono: "☕",

        aceptaRFID: true,

        aceptaQR: true,

        productos: [

            {
                id: 5,
                nombre: "Frappé",
                descripcion: "Una bebida fría y refrescante.",
                categoria: "bebidas",
                precio: 65,
                icono: "🧋",
                imagen: ""
            },

            {
                id: 6,
                nombre: "Croissant",
                descripcion: "Delicioso pan de textura ligera.",
                categoria: "postres",
                precio: 35,
                icono: "🥐",
                imagen: ""
            },

            {
                id: 7,
                nombre: "Capuchino",
                descripcion: "Café con leche y espuma cremosa.",
                categoria: "bebidas",
                precio: 45,
                icono: "☕",
                imagen: ""
            },

            {
                id: 8,
                nombre: "Torta",
                descripcion: "Una opción para disfrutar a cualquier hora.",
                categoria: "alimentos",
                precio: 55,
                icono: "🥪",
                imagen: ""
            }

        ],

        recompensas: [

            {
                id: 2,
                nombre: "Croissant",
                descripcion: "El acompañamiento perfecto para tu café.",
                puntos: 40,
                icono: "🥐"
            },

            {
                id: 4,
                nombre: "Frappé",
                descripcion: "Disfruta de una recompensa refrescante.",
                puntos: 70,
                icono: "🧋"
            }

        ]

    }

];


/* =========================================
   2. ESTADO INICIAL DE LA PANTALLA
========================================= */

// Cafetería que el estudiante está consultando.

let cafeteriaSeleccionada = null;

// Botón utilizado para abrir una cafetería.

let botonCafeteriaAnterior = null;


/* =========================================
   3. ELEMENTOS DEL HTML
========================================= */

const cafeteriasList =
    document.getElementById("cafeteriasList");

const cafeteriasCounter =
    document.getElementById("cafeteriasCounter");

const cafeteriaStatusFilter =
    document.getElementById("cafeteriaStatusFilter");

const emptyCafeterias =
    document.getElementById("emptyCafeterias");

const cafeteriaDetails =
    document.getElementById("cafeteriaDetails");

const selectedCafeteriaName =
    document.getElementById("selectedCafeteriaName");

const selectedCafeteriaLocation =
    document.getElementById("selectedCafeteriaLocation");

const closeCafeteriaDetails =
    document.getElementById("closeCafeteriaDetails");

const productCategoryFilter =
    document.getElementById("productCategoryFilter");

const cafeteriaMenuList =
    document.getElementById("cafeteriaMenuList");

const emptyCafeteriaMenu =
    document.getElementById("emptyCafeteriaMenu");

const cafeteriaRewardsList =
    document.getElementById("cafeteriaRewardsList");

const emptyCafeteriaRewards =
    document.getElementById("emptyCafeteriaRewards");

const cafeteriaAddress =
    document.getElementById("cafeteriaAddress");

const cafeteriaSchedule =
    document.getElementById("cafeteriaSchedule");

const cafeteriaServiceDays =
    document.getElementById("cafeteriaServiceDays");

const cafeteriaRFIDStatus =
    document.getElementById("cafeteriaRFIDStatus");

const cafeteriaQRStatus =
    document.getElementById("cafeteriaQRStatus");

const cafeteriaTabs =
    document.querySelectorAll(".cafeteria-tab");

const cafeteriaPanels =
    document.querySelectorAll(".cafeteria-tab-panel");


/* =========================================
   4. FORMATO DE PRECIOS Y PUNTOS
========================================= */

// Mostrar cantidades en pesos mexicanos.

function formatearPrecio(precio) {

    return precio.toLocaleString("es-MX", {

        style: "currency",

        currency: "MXN"

    });

}


// Mostrar hasta tres decimales en los puntos.

function formatearPuntos(puntos) {

    return puntos.toLocaleString("es-MX", {

        maximumFractionDigits: 3

    });

}


// Regla de acumulación:
// Cada $10 MXN de compra generan 1 punto.
//
// Se convierte primero a centavos para evitar
// errores innecesarios de precisión decimal.

function calcularPuntos(precio) {

    const centavos = Math.round(precio * 100);

    return centavos / 1000;

}


/* =========================================
   5. GENERAR TARJETAS DE CAFETERÍAS
========================================= */

function mostrarCafeterias(lista) {

    // Eliminar las tarjetas anteriores.

    cafeteriasList.replaceChildren();


    // Actualizar el contador.

    const cantidad = lista.length;

    cafeteriasCounter.textContent =
        cantidad === 1
            ? "1 cafetería participante"
            : `${cantidad} cafeterías participantes`;


    // Mostrar mensaje cuando no existan resultados.

    emptyCafeterias.hidden = cantidad > 0;


    // Generar una tarjeta por cada cafetería.

    lista.forEach(cafeteria => {

        const tarjeta = document.createElement("article");

        tarjeta.className = "cafeteria-card";

        tarjeta.dataset.cafeteriaId = cafeteria.id;


        // Identificar si la cafetería está seleccionada.

        if (
            cafeteriaSeleccionada &&
            cafeteriaSeleccionada.id === cafeteria.id
        ) {

            tarjeta.classList.add("selected");

        }


        // Estructura de la tarjeta.

        tarjeta.innerHTML = `

            <div class="cafeteria-image">

                <div class="cafeteria-placeholder">

                    <span class="cafeteria-placeholder-icon"></span>

                    <span class="cafeteria-placeholder-text">

                        Fotografía próximamente

                    </span>

                </div>

                <div class="cafeteria-status">

                    <span class="status-dot"></span>

                    <span class="status-text"></span>

                </div>

            </div>


            <div class="cafeteria-card-content">

                <h3></h3>

                <div class="cafeteria-card-information">

                    <div class="cafeteria-card-row">

                        <span>📍</span>

                        <span class="cafeteria-location"></span>

                    </div>

                    <div class="cafeteria-card-row">

                        <span>🕒</span>

                        <span class="cafeteria-schedule"></span>

                    </div>

                    <div class="cafeteria-card-row">

                        <span>🎁</span>

                        <span class="cafeteria-rewards-count"></span>

                    </div>

                    <div class="cafeteria-card-row cafeteria-acceptance">

                        <span>✓</span>

                        <span class="cafeteria-acceptance-text"></span>

                    </div>

                </div>

                <button type="button"
                        class="cafeteria-view-button"
                        aria-controls="cafeteriaDetails"
                        aria-expanded="false">

                    Ver cafetería

                </button>

            </div>

        `;


        // Colocar los datos correspondientes.

        tarjeta.querySelector("h3").textContent =
            cafeteria.nombre;

        tarjeta.querySelector(
            ".cafeteria-placeholder-icon"
        ).textContent = cafeteria.icono;

        tarjeta.querySelector(
            ".cafeteria-location"
        ).textContent = cafeteria.ubicacion;

        tarjeta.querySelector(
            ".cafeteria-schedule"
        ).textContent = cafeteria.horario;


        const cantidadRecompensas =
            cafeteria.recompensas.length;

        tarjeta.querySelector(
            ".cafeteria-rewards-count"
        ).textContent =
            cantidadRecompensas === 1
                ? "1 recompensa disponible"
                : `${cantidadRecompensas} recompensas disponibles`;


        tarjeta.querySelector(
            ".cafeteria-acceptance-text"
        ).textContent =
            cafeteria.aceptaRFID || cafeteria.aceptaQR
                ? "Acepta COFFI"
                : "COFFI no disponible";


        // Mostrar el estado abierto o cerrado.

        const estado =
            tarjeta.querySelector(".cafeteria-status");

        const textoEstado =
            tarjeta.querySelector(".status-text");

        const estaAbierta =
            cafeteria.estado === "open";

        estado.classList.add(
            estaAbierta ? "open" : "closed"
        );

        textoEstado.textContent =
            estaAbierta ? "Abierta" : "Cerrada";


        // Mostrar fotografía si existe.

        if (cafeteria.imagen) {

            const imagen = document.createElement("img");

            imagen.alt = cafeteria.nombre;

            imagen.loading = "lazy";

            imagen.hidden = true;


            imagen.addEventListener("load", function () {

                imagen.hidden = false;

                tarjeta.querySelector(
                    ".cafeteria-placeholder"
                ).hidden = true;

            });


            // Si la imagen falla, conservar el icono.

            imagen.addEventListener("error", function () {

                imagen.remove();

            });


            tarjeta.querySelector(
                ".cafeteria-image"
            ).prepend(imagen);

            imagen.src = cafeteria.imagen;

        }


        // Activar el botón de la cafetería.

        const boton =
            tarjeta.querySelector(".cafeteria-view-button");

        boton.setAttribute(

            "aria-expanded",

            String(
                cafeteriaSeleccionada?.id === cafeteria.id
            )

        );

        boton.addEventListener("click", function () {

            abrirCafeteria(cafeteria.id, boton);

        });


        // Agregar la tarjeta a la pantalla.

        cafeteriasList.appendChild(tarjeta);

    });

}


/* =========================================
   6. FILTRAR CAFETERÍAS
========================================= */

function filtrarCafeterias() {

    const filtro = cafeteriaStatusFilter.value;

    let resultado = cafeterias;


    // Filtrar por estado.

    if (filtro !== "all") {

        resultado = cafeterias.filter(cafeteria =>

            cafeteria.estado === filtro

        );

    }


    // Cerrar el panel si la cafetería seleccionada
    // ya no pertenece a los resultados.

    if (
        cafeteriaSeleccionada &&
        !resultado.some(cafeteria =>

            cafeteria.id === cafeteriaSeleccionada.id

        )
    ) {

        cerrarCafeteria(false);

    }


    mostrarCafeterias(resultado);

}


/* =========================================
   7. ABRIR INFORMACIÓN DE UNA CAFETERÍA
========================================= */

function abrirCafeteria(id, boton) {

    const cafeteria = cafeterias.find(item =>

        item.id === id

    );

    if (!cafeteria) {

        return;

    }


    // Guardar la cafetería seleccionada.

    cafeteriaSeleccionada = cafeteria;

    botonCafeteriaAnterior = boton;


    // Actualizar el encabezado.

    selectedCafeteriaName.textContent =
        cafeteria.nombre;

    selectedCafeteriaLocation.textContent =
        cafeteria.ubicacion;


    // Reiniciar el filtro de productos.

    productCategoryFilter.value = "all";


    // Cargar toda la información.

    mostrarProductos(cafeteria.productos);

    mostrarRecompensas(cafeteria.recompensas);

    mostrarInformacion(cafeteria);


    // Mostrar el panel.

    cafeteriaDetails.hidden = false;


    // Abrir inicialmente la pestaña Menú.

    cambiarPestana("menu");


    // Actualizar las tarjetas seleccionadas.

    actualizarSeleccionCafeteria();


    // Llevar al estudiante al panel de información.

    const movimientoReducido = window.matchMedia(

        "(prefers-reduced-motion: reduce)"

    ).matches;

    cafeteriaDetails.scrollIntoView({

        behavior: movimientoReducido ? "auto" : "smooth",

        block: "start"

    });


    // Facilitar la navegación con teclado.

    document.getElementById("menuTab").focus({

        preventScroll: true

    });

}


/* =========================================
   8. CERRAR INFORMACIÓN DE LA CAFETERÍA
========================================= */

function cerrarCafeteria(restaurarEnfoque = true) {

    cafeteriaDetails.hidden = true;

    cafeteriaSeleccionada = null;


    actualizarSeleccionCafeteria();


    // Regresar al botón utilizado anteriormente.

    if (restaurarEnfoque) {

        if (
            botonCafeteriaAnterior &&
            botonCafeteriaAnterior.isConnected
        ) {

            botonCafeteriaAnterior.focus();

        } else {

            cafeteriaStatusFilter.focus();

        }

    }


    botonCafeteriaAnterior = null;

}


/* =========================================
   9. IDENTIFICAR LA CAFETERÍA SELECCIONADA
========================================= */

function actualizarSeleccionCafeteria() {

    const tarjetas =
        document.querySelectorAll(".cafeteria-card");

    tarjetas.forEach(tarjeta => {

        const seleccionada =

            cafeteriaSeleccionada !== null &&

            tarjeta.dataset.cafeteriaId ===
            cafeteriaSeleccionada.id;


        tarjeta.classList.toggle(

            "selected",

            seleccionada

        );


        tarjeta.querySelector(
            ".cafeteria-view-button"
        ).setAttribute(

            "aria-expanded",

            String(seleccionada)

        );

    });

}


/* =========================================
   10. CAMBIAR ENTRE PESTAÑAS
========================================= */

function cambiarPestana(pestana) {

    cafeteriaTabs.forEach(boton => {

        const activa =
            boton.dataset.tab === pestana;

        boton.classList.toggle("active", activa);

        boton.setAttribute(

            "aria-selected",

            String(activa)

        );

        boton.tabIndex = activa ? 0 : -1;

    });


    // Ocultar todos los paneles.

    cafeteriaPanels.forEach(panel => {

        panel.hidden = true;

    });


    // Relacionar cada pestaña con su panel.

    const paneles = {

        menu: "cafeteriaMenuPanel",

        rewards: "cafeteriaRewardsPanel",

        information: "cafeteriaInformationPanel"

    };


    // Mostrar únicamente el panel seleccionado.

    const panelActivo =
        document.getElementById(paneles[pestana]);

    if (panelActivo) {

        panelActivo.hidden = false;

    }

}


/* =========================================
   11. MOSTRAR PRODUCTOS DE LA CAFETERÍA
========================================= */

function mostrarProductos(productos) {

    cafeteriaMenuList.replaceChildren();

    emptyCafeteriaMenu.hidden =
        productos.length > 0;


    productos.forEach(producto => {

        const puntosGenerados =
            calcularPuntos(producto.precio);


        const tarjeta = document.createElement("article");

        tarjeta.className = "cafeteria-product-item";


        tarjeta.innerHTML = `

            <div class="cafeteria-product-information">

                <div class="cafeteria-product-icon"></div>

                <div class="cafeteria-product-text">

                    <h4></h4>

                    <p></p>

                </div>

            </div>


            <div class="cafeteria-product-price">

                <strong></strong>

                <span class="cafeteria-product-points"></span>

            </div>

        `;


        // Mostrar la información del producto.

        const icono =
            tarjeta.querySelector(".cafeteria-product-icon");

        icono.textContent = producto.icono;

        tarjeta.querySelector("h4").textContent =
            producto.nombre;

        tarjeta.querySelector("p").textContent =
            producto.descripcion;

        tarjeta.querySelector("strong").textContent =
            formatearPrecio(producto.precio);

        tarjeta.querySelector(
            ".cafeteria-product-points"
        ).textContent =
            `+${formatearPuntos(puntosGenerados)} puntos`;


        // Mostrar imagen si el producto cuenta con una.

        if (producto.imagen) {

            const imagen = document.createElement("img");

            imagen.alt = producto.nombre;

            imagen.loading = "lazy";

            imagen.addEventListener("load", function () {

                icono.replaceChildren(imagen);

            });

            imagen.src = producto.imagen;

        }


        cafeteriaMenuList.appendChild(tarjeta);

    });

}


/* =========================================
   12. FILTRAR PRODUCTOS POR CATEGORÍA
========================================= */

function filtrarProductos() {

    if (!cafeteriaSeleccionada) {

        return;

    }

    const filtro = productCategoryFilter.value;


    if (filtro === "all") {

        mostrarProductos(

            cafeteriaSeleccionada.productos

        );

    } else {

        const resultado =
            cafeteriaSeleccionada.productos.filter(

                producto => producto.categoria === filtro

            );

        mostrarProductos(resultado);

    }

}


/* =========================================
   13. MOSTRAR RECOMPENSAS DE LA CAFETERÍA
========================================= */

function mostrarRecompensas(recompensas) {

    cafeteriaRewardsList.replaceChildren();

    emptyCafeteriaRewards.hidden =
        recompensas.length > 0;


    recompensas.forEach(recompensa => {

        const tarjeta = document.createElement("article");

        tarjeta.className = "cafeteria-reward-item";


        tarjeta.innerHTML = `

            <div class="cafeteria-reward-information">

                <div class="cafeteria-reward-icon"></div>

                <div class="cafeteria-reward-text">

                    <h4></h4>

                    <p></p>

                </div>

            </div>


            <div class="cafeteria-reward-cost">

                <div class="stat-icon bean-icon"
                     aria-hidden="true">

                    <span class="bean-art"></span>

                </div>

                <span class="reward-points"></span>

            </div>

        `;


        tarjeta.querySelector(
            ".cafeteria-reward-icon"
        ).textContent = recompensa.icono;

        tarjeta.querySelector("h4").textContent =
            recompensa.nombre;

        tarjeta.querySelector("p").textContent =
            recompensa.descripcion;

        tarjeta.querySelector(
            ".reward-points"
        ).textContent =
            `${formatearPuntos(recompensa.puntos)} puntos`;


        cafeteriaRewardsList.appendChild(tarjeta);

    });

}


/* =========================================
   14. MOSTRAR INFORMACIÓN GENERAL
========================================= */

function mostrarInformacion(cafeteria) {

    cafeteriaAddress.textContent =
        cafeteria.direccion;

    cafeteriaSchedule.textContent =
        cafeteria.horario;

    cafeteriaServiceDays.textContent =
        cafeteria.diasServicio;


    cafeteriaRFIDStatus.textContent =
        cafeteria.aceptaRFID
            ? "Acepta tarjetas RFID COFFI."
            : "Servicio no disponible.";


    cafeteriaQRStatus.textContent =
        cafeteria.aceptaQR
            ? "Acepta códigos QR COFFI."
            : "Servicio no disponible.";

}


/* =========================================
   15. SIMULAR ESTADO DE LAS CAFETERÍAS

   Función para realizar pruebas desde
   la consola del navegador.
========================================= */

function simularEstadoCafeteriaCOFFI(id, estado) {

    const cafeteria = cafeterias.find(item =>

        item.id === id

    );


    // Comprobar que la cafetería exista.

    if (!cafeteria) {

        console.error("La cafetería no existe.");

        return;

    }


    // Validar el estado ingresado.

    if (estado !== "open" && estado !== "closed") {

        console.error(

            'Utiliza "open" o "closed".'

        );

        return;

    }


    // Actualizar el estado.

    cafeteria.estado = estado;

    filtrarCafeterias();


    console.log(

        `${cafeteria.nombre}: ${
            estado === "open" ? "Abierta" : "Cerrada"
        }`

    );

}


/* =========================================
   16. NAVEGACIÓN DE PESTAÑAS CON TECLADO
========================================= */

function navegarPestanas(evento, indice) {

    let siguienteIndice = indice;

    const total = cafeteriaTabs.length;


    switch (evento.key) {

        case "ArrowRight":

            siguienteIndice = (indice + 1) % total;

            break;


        case "ArrowLeft":

            siguienteIndice = (indice - 1 + total) % total;

            break;


        case "Home":

            siguienteIndice = 0;

            break;


        case "End":

            siguienteIndice = total - 1;

            break;


        default:

            return;

    }


    evento.preventDefault();

    const siguientePestana =
        cafeteriaTabs[siguienteIndice];

    cambiarPestana(siguientePestana.dataset.tab);

    siguientePestana.focus();

}


/* =========================================
   17. INICIALIZAR LA PANTALLA
========================================= */

document.addEventListener("DOMContentLoaded", function () {

    // Mostrar todas las cafeterías.

    mostrarCafeterias(cafeterias);


    // Activar filtro de establecimientos.

    cafeteriaStatusFilter.addEventListener(

        "change",

        filtrarCafeterias

    );


    // Activar filtro de productos.

    productCategoryFilter.addEventListener(

        "change",

        filtrarProductos

    );


    // Activar botón para cerrar el panel.

    closeCafeteriaDetails.addEventListener(

        "click",

        function () {

            cerrarCafeteria();

        }

    );


    // Activar las pestañas.

    cafeteriaTabs.forEach((boton, indice) => {

        boton.addEventListener("click", function () {

            cambiarPestana(boton.dataset.tab);

        });


        boton.addEventListener("keydown", function (evento) {

            navegarPestanas(evento, indice);

        });

    });


    console.log(

        "COFFI: Pantalla de cafeterías inicializada correctamente."

    );

});

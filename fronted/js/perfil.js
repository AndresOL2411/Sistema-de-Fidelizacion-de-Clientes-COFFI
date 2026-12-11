
/* ==========================================
   1. DATOS DEL ESTUDIANTE
========================================== */

// Información obtenida desde Python y SQL Server.

const estudiante = {

    nombre: "",

    matricula: "",

    correo: "",

    carrera: "",

    institucion: "",

    miembroDesde: null,

    fotografia: "",

    puntos: 0,

    racha: 0,

    compras: 0,

    canjes: 0,

    puntosAcumulados: 0,

    mejorRacha: 0,

    tarjeta: null,

    correoVerificado: false

};

/* ==========================================
   2. CONFIGURACIÓN DEL ESTUDIANTE
========================================== */

const preferencias = {

    notificacionesRecompensas: true,

    recordatoriosRacha: true,

    animaciones: true

};


// Controlar las operaciones de tarjetas RFID.

let operacionRFIDEnProceso = false;


// Contraseña ficticia, únicamente para esta demo.
// No utilizar este método en producción.

let contrasenaDemo = "Coffi1234";


// Acción pendiente de confirmación.

let accionPendiente = null;


// Temporizador de mensajes.

let temporizadorMensaje;


// Fotografía temporal.

let fotografiaTemporal = null;


/* ==========================================
   3. CATÁLOGO PROVISIONAL DE CARRERAS
========================================== */

// Posteriormente utilizaremos el mismo catálogo
// de carreras que contiene nuestro registro.

const carreras = [

    "Ingeniería en Sistemas Computacionales",

    "Ingeniería Industrial",

    "Ingeniería Mecánica",

    "Ingeniería Eléctrica",

    "Ingeniería Electrónica",

    "Ingeniería en Gestión Empresarial",

    "Ingeniería en Tecnologías de la Información y Comunicaciones",

    "Licenciatura en Administración"

];


/* ==========================================
   4. CATÁLOGO DE LOGROS COFFI
========================================== */

// Cada logro tiene una condición para desbloquearse.

const logros = [

    {

        id: 1,

        nombre: "Mi primera taza",

        descripcion: "Realiza tu primera compra.",

        icono: "☕",

        condicion: () => estudiante.compras >= 1

    },

    {

        id: 2,

        nombre: "Café constante",

        descripcion: "Alcanza una racha de 3 días.",

        icono: "🔥",

        condicion: () => estudiante.mejorRacha >= 3

    },

    {

        id: 3,

        nombre: "Sembrando granitos",

        descripcion: "Acumula 100 puntos COFFI.",

        icono: "🌱",

        condicion: () => estudiante.puntosAcumulados >= 100

    },

    {

        id: 4,

        nombre: "Mi primer premio",

        descripcion: "Canjea tu primera recompensa.",

        icono: "🎁",

        condicion: () => estudiante.canjes >= 1

    },

    {

        id: 5,

        nombre: "Maestro del café",

        descripcion: "Realiza 25 compras.",

        icono: "🏆",

        condicion: () => estudiante.compras >= 25

    },

    {

        id: 6,

        nombre: "Leyenda COFFI",

        descripcion: "Alcanza una racha de 30 días.",

        icono: "👑",

        condicion: () => estudiante.mejorRacha >= 30

    }

];


/* ==========================================
   5. ELEMENTOS DEL HTML
========================================== */

// Función auxiliar para localizar elementos.

const obtenerElemento = (id) => {

    return document.getElementById(id);

};


// Información principal.

const sidebarStudentName =
    obtenerElemento("sidebarStudentName");

const profileStudentName =
    obtenerElemento("profileStudentName");

const profileInstitution =
    obtenerElemento("profileInstitution");

const profileMemberTitle =
    obtenerElemento("profileMemberTitle");

const profileMemberSince =
    obtenerElemento("profileMemberSince");


// Fotografía.

const profileAvatarImage =
    obtenerElemento("profileAvatarImage");

const profileAvatarPlaceholder =
    obtenerElemento("profileAvatarPlaceholder");

const profileAvatarInput =
    obtenerElemento("profileAvatarInput");

const changeAvatarButton =
    obtenerElemento("changeAvatarButton");


// Estadísticas.

const profileTotalPoints =
    obtenerElemento("profileTotalPoints");

const profileCurrentStreak =
    obtenerElemento("profileCurrentStreak");

const profileTotalPurchases =
    obtenerElemento("profileTotalPurchases");

const profileTotalRedemptions =
    obtenerElemento("profileTotalRedemptions");

const profileStreakIcon =
    obtenerElemento("profileStreakIcon");


// Identidad digital.

const digitalCardNumber =
    obtenerElemento("digitalCardNumber");

const digitalCardHolder =
    obtenerElemento("digitalCardHolder");

const profileCardStatus =
    obtenerElemento("profileCardStatus");

const profileCardStatusText =
    obtenerElemento("profileCardStatusText");


// Logros.

const achievementsList =
    obtenerElemento("achievementsList");

const achievementsCounter =
    obtenerElemento("achievementsCounter");

const achievementsPercentage =
    obtenerElemento("achievementsPercentage");

const achievementsProgressFill =
    obtenerElemento("achievementsProgressFill");

const achievementsProgressTrack =
    obtenerElemento("achievementsProgressTrack");


// Datos personales.

const personalFullName =
    obtenerElemento("personalFullName");

const personalEnrollment =
    obtenerElemento("personalEnrollment");

const personalCareer =
    obtenerElemento("personalCareer");

const personalEmail =
    obtenerElemento("personalEmail");


// Ventanas emergentes.

const profileQRModal =
    obtenerElemento("profileQRModal");

const profileRFIDModal =
    obtenerElemento("profileRFIDModal");

const personalDataModal =
    obtenerElemento("personalDataModal");

const changePasswordModal =
    obtenerElemento("changePasswordModal");

const profileConfirmationModal =
    obtenerElemento("profileConfirmationModal");

const profileSuccessModal =
    obtenerElemento("profileSuccessModal");


/* ==========================================
   6. FORMATO DE LOS PUNTOS
========================================== */

function formatearPuntos(puntos) {

    return puntos.toLocaleString("es-MX", {

        maximumFractionDigits: 3

    });

}


/* ==========================================
   7. ACTUALIZAR INFORMACIÓN DEL ESTUDIANTE
========================================== */

function actualizarIdentidad() {

    sidebarStudentName.textContent =
        estudiante.nombre;

    profileStudentName.textContent =
        estudiante.nombre;

    profileInstitution.textContent =
        estudiante.institucion;

    profileMemberSince.textContent =
        estudiante.miembroDesde
            ? `Miembro desde ${estudiante.miembroDesde}`
            : "Comunidad COFFI";

    digitalCardHolder.textContent =
        estudiante.nombre.toUpperCase();

    personalFullName.textContent =
        estudiante.nombre;

    personalEnrollment.textContent =
        estudiante.matricula;

    personalCareer.textContent =
        estudiante.carrera;

    personalEmail.textContent =
        estudiante.correo;


    // Distintivo provisional según las compras.

    if (estudiante.compras >= 25) {

        profileMemberTitle.textContent =
            "Maestro del café";

    } else if (estudiante.compras >= 10) {

        profileMemberTitle.textContent =
            "Amante del café";

    } else {

        profileMemberTitle.textContent =
            "Miembro de COFFI";

    }


    // Estado de verificación del correo.

    obtenerElemento("emailVerificationStatus")
        .textContent = estudiante.correoVerificado

        ? "Correo verificado (simulación)."

        : "Correo pendiente de verificación.";

}


/* ==========================================
   8. ACTUALIZAR ESTADÍSTICAS
========================================== */

function actualizarEstadisticas() {

    profileTotalPoints.textContent =
        formatearPuntos(estudiante.puntos);

    profileCurrentStreak.textContent =
        estudiante.racha;

    profileTotalPurchases.textContent =
        estudiante.compras;

    profileTotalRedemptions.textContent =
        estudiante.canjes;


    // Cambiar el estado de la taza de café.

    profileStreakIcon.classList.toggle(

        "cold",

        estudiante.racha === 0

    );

    profileStreakIcon.classList.toggle(

        "hot",

        estudiante.racha > 0

    );

}


/* ==========================================
   9. CAMBIAR FOTOGRAFÍA DE PERFIL
========================================== */

function actualizarFotografia() {

    if (estudiante.fotografia) {

        profileAvatarImage.src =
            estudiante.fotografia;

        profileAvatarImage.hidden = false;

        profileAvatarPlaceholder.hidden = true;

    } else {

        profileAvatarImage.removeAttribute("src");

        profileAvatarImage.hidden = true;

        profileAvatarPlaceholder.hidden = false;

    }

}


function cambiarFotografia(evento) {

    const archivo = evento.target.files[0];

    if (!archivo) {

        return;

    }


    // Formatos permitidos.

    const formatosPermitidos = [

        "image/png",

        "image/jpeg",

        "image/webp"

    ];


    if (!formatosPermitidos.includes(archivo.type)) {

        mostrarMensaje(

            "Formato no compatible",

            "Selecciona una imagen PNG, JPG o WEBP."

        );

        profileAvatarInput.value = "";

        return;

    }


    // Tamaño máximo de 5 MB.

    if (archivo.size > 5 * 1024 * 1024) {

        mostrarMensaje(

            "La imagen es demasiado grande",

            "Selecciona una fotografía menor a 5 MB."

        );

        profileAvatarInput.value = "";

        return;

    }


    // Crear una dirección temporal para la imagen.

    const nuevaFotografia =
        URL.createObjectURL(archivo);

    const imagenPrueba = new Image();


    imagenPrueba.onload = function () {

        if (fotografiaTemporal) {

            URL.revokeObjectURL(fotografiaTemporal);

        }

        fotografiaTemporal = nuevaFotografia;

        estudiante.fotografia = nuevaFotografia;

        actualizarFotografia();

        mostrarExito(

            "¡Qué bien te ves!",

            "Tu fotografía de perfil se ha actualizado."

        );

    };


    imagenPrueba.onerror = function () {

        URL.revokeObjectURL(nuevaFotografia);

        mostrarMensaje(

            "No pudimos abrir la imagen",

            "Selecciona otra fotografía e inténtalo nuevamente."

        );

    };


    imagenPrueba.src = nuevaFotografia;

    profileAvatarInput.value = "";

}


/* ==========================================
   10. MOSTRAR LOS LOGROS
========================================== */

function mostrarLogros() {

    achievementsList.replaceChildren();

    let desbloqueados = 0;


    logros.forEach(logro => {

        const desbloqueado = logro.condicion();

        if (desbloqueado) {

            desbloqueados++;

        }


        const tarjeta =
            document.createElement("article");


        tarjeta.className = desbloqueado

            ? "achievement-card unlocked"

            : "achievement-card locked";


        tarjeta.innerHTML = `

            <div class="achievement-icon">

                <span class="achievement-symbol"></span>

                <span class="achievement-lock"
                      aria-hidden="true">

                    🔒

                </span>

            </div>

            <h3></h3>

            <p class="achievement-description"></p>

            <span class="achievement-status"></span>

        `;


        tarjeta.querySelector(
            ".achievement-symbol"
        ).textContent = logro.icono;


        tarjeta.querySelector("h3")
            .textContent = logro.nombre;


        tarjeta.querySelector(
            ".achievement-description"
        ).textContent = logro.descripcion;


        tarjeta.querySelector(
            ".achievement-status"
        ).textContent = desbloqueado

            ? "✓ Desbloqueado"

            : "Bloqueado";


        achievementsList.appendChild(tarjeta);

    });


    // Calcular porcentaje de progreso.

    const porcentaje = Math.round(

        desbloqueados / logros.length * 100

    );


    achievementsCounter.textContent =
        `${desbloqueados} de ${logros.length}`;


    achievementsPercentage.textContent =
        `${porcentaje}%`;


    achievementsProgressFill.style.width =
        `${porcentaje}%`;


    achievementsProgressTrack.setAttribute(

        "aria-valuenow",

        porcentaje

    );

}


/* ==========================================
   11. ACTUALIZAR TARJETA DIGITAL RFID
========================================== */

function actualizarTarjeta() {

    const vinculada = estudiante.tarjeta !== null;


    digitalCardNumber.textContent = vinculada

        ? estudiante.tarjeta

        : "SIN VINCULAR";


    profileCardStatus.classList.toggle(

        "linked",

        vinculada

    );


    profileCardStatus.classList.toggle(

        "unlinked",

        !vinculada

    );


    profileCardStatusText.textContent = vinculada

        ? "Tarjeta vinculada"

        : "Tarjeta sin vincular";


    // Actualizar también la ventana emergente.

    obtenerElemento("modalRFIDStatus")
        .textContent = vinculada

        ? "Tarjeta vinculada correctamente"

        : "Sin tarjeta vinculada";


    obtenerElemento("modalRFIDNumber")
        .textContent = vinculada

        ? estudiante.tarjeta

        : "Sin identificador";


    obtenerElemento("linkRFIDForm").hidden =
        vinculada;


    obtenerElemento("unlinkRFIDButton").hidden =
        !vinculada;

}


/* ==========================================
   12. ABRIR ADMINISTRACIÓN RFID
========================================== */

function abrirTarjetaRFID() {

    actualizarTarjeta();

    obtenerElemento("rfidCardInput").value = "";

    limpiarError("rfidFormError");

    profileRFIDModal.showModal();

}



/* ==========================================
   13. VINCULAR TARJETA RFID REAL
========================================== */

async function vincularTarjeta(evento) {

    evento.preventDefault();

    limpiarError("rfidFormError");


    // Evitar solicitudes duplicadas.

    if (operacionRFIDEnProceso) {

        return;

    }


    // Obtener el identificador ingresado.

    const identificador =
        obtenerElemento("rfidCardInput")
        .value.trim().toUpperCase();


    // Validar el identificador.

    if (!identificador || identificador.length > 50) {

        mostrarError(

            "rfidFormError",

            "Ingresa un identificador válido."

        );

        return;

    }


    // Comprobar si ya existe una tarjeta.

    if (estudiante.tarjeta !== null) {

        mostrarError(

            "rfidFormError",

            "Ya tienes una tarjeta vinculada."

        );

        return;

    }


    operacionRFIDEnProceso = true;


    // Desactivar el botón durante la solicitud.

    const boton = obtenerElemento("linkRFIDForm")
        .querySelector('button[type="submit"]');

    if (boton) boton.disabled = true;


    try {

        // ==================================
        // VINCULAR TARJETA EN SQL SERVER
        // ==================================

        const resultado = await solicitarAPI(

            "/api/estudiantes/tarjeta",

            "POST",

            {
                codigo: identificador
            },

            true

        );


        // Obtener el identificador real.

        estudiante.tarjeta =
            resultado.tarjeta.codigo;


        // Actualizar nuestra tarjeta digital.

        actualizarTarjeta();


        // Cerrar la ventana de administración.

        profileRFIDModal.close();


        // ==================================
        // CELEBRACIÓN ORIGINAL DE COFFI
        // ==================================

        obtenerElemento("rfidCelebrationCardNumber")
            .textContent = estudiante.tarjeta;


        obtenerElemento("rfidCelebrationModal")
            .showModal();


        console.log(
            "Tarjeta RFID vinculada correctamente."
        );


    } catch (error) {

        // Comprobar la sesión.

        if (!obtenerToken()) {

            salirDeCOFFI();

            return;

        }


        // Mostrar el error enviado por Python.

        mostrarError(

            "rfidFormError",

            error.message

        );


    } finally {

        operacionRFIDEnProceso = false;

        if (boton) boton.disabled = false;

    }

}

/* ==========================================
   14. DESVINCULAR TARJETA RFID REAL
========================================== */

function solicitarDesvinculacion() {

    if (operacionRFIDEnProceso) {

        return;

    }


    profileRFIDModal.close();


    solicitarConfirmacion(

        "¿Desvincular tu tarjeta?",

        "Tu tarjeta dejará de estar asociada a tu cuenta. Tus puntos y logros se conservarán.",

        async function () {

            if (operacionRFIDEnProceso) {

                return;

            }


            operacionRFIDEnProceso = true;


            try {

                // Desvincular en SQL Server.

                await solicitarAPI(

                    "/api/estudiantes/tarjeta",

                    "DELETE",

                    null,

                    true

                );


                // Actualizar la tarjeta digital.

                estudiante.tarjeta = null;

                actualizarTarjeta();


                // Mostrar confirmación.

                mostrarExito(

                    "Tarjeta desvinculada",

                    "Puedes volver a vincularla cuando lo necesites."

                );


            } catch (error) {

                if (!obtenerToken()) {

                    salirDeCOFFI();

                    return;

                }


                mostrarMensaje(

                    "No pudimos desvincular tu tarjeta",

                    error.message

                );


            } finally {

                operacionRFIDEnProceso = false;

            }

        },

        "Desvincular"

    );

}

/* ==========================================
   15. CONTROL DEL CÓDIGO QR REAL
========================================== */

// Evitar solicitudes duplicadas.

let qrEnProceso = false;

/* ==========================================
   16. MOSTRAR CÓDIGO QR REAL
========================================== */

async function mostrarCodigoQR() {

    // Evitar solicitudes duplicadas.

    if (qrEnProceso) return;

    qrEnProceso = true;


    const boton = obtenerElemento("showQRButton");

    boton.disabled = true;


    try {

        // ==================================
        // 16.1 CONSULTAR QR DESDE PYTHON
        // ==================================

        const resultado = await solicitarAPI(

            "/api/estudiantes/qr",

            "GET",

            null,

            true

        );


        // ==================================
        // 16.2 CREAR LA IMAGEN DEL QR
        // ==================================

        const imagen = document.createElement("img");

        imagen.src = resultado.imagen_qr;

        imagen.alt = "Código QR personal de COFFI";

        imagen.style.width = "100%";

        imagen.style.maxWidth = "220px";

        imagen.style.height = "auto";

        imagen.style.display = "block";

        imagen.style.margin = "0 auto";


        // ==================================
        // 16.3 MOSTRAR DATOS DEL ESTUDIANTE
        // ==================================

        obtenerElemento("profileQRStudentName")
            .textContent = resultado.nombre;


        obtenerElemento("profileQRIdentifier")
            .textContent = resultado.identificador;


        // ==================================
        // 16.4 MOSTRAR IMAGEN QR
        // ==================================

        const contenedorQR =
            obtenerElemento("profileQRCode");


        contenedorQR.replaceChildren(imagen);


        // ==================================
        // 16.5 ABRIR VENTANA DEL QR
        // ==================================

        profileQRModal.showModal();


    } catch (error) {

        if (!obtenerToken()) {

            salirDeCOFFI();

            return;

        }


        mostrarMensaje(

            "No pudimos generar tu código QR",

            error.message

        );


    } finally {

        qrEnProceso = false;

        boton.disabled = false;

    }

}
/* ==========================================
   17. CARGAR LAS CARRERAS
========================================== */

function cargarCarreras() {

    const selector =
        obtenerElemento("editCareer");


    selector.replaceChildren();


    const opcionInicial =
        document.createElement("option");

    opcionInicial.value = "";

    opcionInicial.textContent =
        "Selecciona tu carrera";

    selector.appendChild(opcionInicial);


    carreras.forEach(carrera => {

        const opcion =
            document.createElement("option");

        opcion.value = carrera;

        opcion.textContent = carrera;

        selector.appendChild(opcion);

    });

}


/* ==========================================
   18. EDITAR DATOS PERSONALES
========================================== */

function abrirDatosPersonales() {

    limpiarError("personalDataError");


    obtenerElemento("editFullName").value =
        estudiante.nombre;


    obtenerElemento("editCareer").value =
        estudiante.carrera;


    personalDataModal.showModal();

}


function guardarDatosPersonales(evento) {

    evento.preventDefault();

    limpiarError("personalDataError");


    const nombre =
        obtenerElemento("editFullName")

        .value.trim().replace(/\s+/g, " ");


    const carrera =
        obtenerElemento("editCareer").value;


    // Validar nombre.

    if (

        nombre.length < 3 ||

        nombre.length > 120 ||

        !/^[\p{L}\p{M} .'-]+$/u.test(nombre)

    ) {

        mostrarError(

            "personalDataError",

            "Ingresa un nombre válido."

        );

        return;

    }


    // Validar carrera.

    if (!carreras.includes(carrera)) {

        mostrarError(

            "personalDataError",

            "Selecciona una carrera válida."

        );

        return;

    }


    estudiante.nombre = nombre;

    estudiante.carrera = carrera;


    actualizarIdentidad();

    personalDataModal.close();


    mostrarExito(

        "¡Todo listo!",

        "Tu información personal se ha actualizado."

    );

}


/* ==========================================
   19. CAMBIAR CONTRASEÑA
========================================== */

function abrirCambioContrasena() {

    obtenerElemento("changePasswordForm").reset();

    limpiarError("changePasswordError");

    changePasswordModal.showModal();

}


function cambiarContrasena(evento) {

    evento.preventDefault();

    limpiarError("changePasswordError");


    const actual =
        obtenerElemento("currentPassword").value;


    const nueva =
        obtenerElemento("newPassword").value;


    const confirmacion =
        obtenerElemento("confirmNewPassword").value;


    // Comprobar contraseña actual de demostración.

    if (actual !== contrasenaDemo) {

        mostrarError(

            "changePasswordError",

            "La contraseña actual no es correcta."

        );

        return;

    }


    if (nueva.length < 8) {

        mostrarError(

            "changePasswordError",

            "La nueva contraseña debe tener al menos ocho caracteres."

        );

        return;

    }


    if (nueva !== confirmacion) {

        mostrarError(

            "changePasswordError",

            "Las contraseñas no coinciden."

        );

        return;

    }


    if (nueva === actual) {

        mostrarError(

            "changePasswordError",

            "La nueva contraseña debe ser diferente a la actual."

        );

        return;

    }


    // Cambio temporal, únicamente para la demo.

    contrasenaDemo = nueva;


    obtenerElemento("changePasswordForm").reset();

    changePasswordModal.close();


    mostrarExito(

        "¡Tu contraseña está actualizada!",

        "El cambio se realizó correctamente dentro de la simulación."

    );

}


/* ==========================================
   20. CONFIGURACIÓN DEL ESTUDIANTE
========================================== */

function actualizarPreferencias() {

    obtenerElemento("rewardNotifications").checked =
        preferencias.notificacionesRecompensas;


    obtenerElemento("streakNotifications").checked =
        preferencias.recordatoriosRacha;


    obtenerElemento("profileAnimations").checked =
        preferencias.animaciones;


    // Activar o desactivar las animaciones.

    document.body.classList.toggle(

        "profile-no-animations",

        !preferencias.animaciones

    );

}


function guardarPreferencias() {

    preferencias.notificacionesRecompensas =
        obtenerElemento("rewardNotifications").checked;


    preferencias.recordatoriosRacha =
        obtenerElemento("streakNotifications").checked;


    preferencias.animaciones =
        obtenerElemento("profileAnimations").checked;


    actualizarPreferencias();


    const mensaje =
        obtenerElemento("profileSettingsMessage");


    mensaje.textContent =
        "✓ Preferencias actualizadas para esta sesión.";


    mensaje.hidden = false;


    clearTimeout(temporizadorMensaje);


    temporizadorMensaje = setTimeout(() => {

        mensaje.hidden = true;

    }, 3000);

}


/* ==========================================
   21. MENSAJES DE ERROR
========================================== */

function mostrarError(id, mensaje) {

    const elemento = obtenerElemento(id);

    elemento.textContent = mensaje;

    elemento.hidden = false;

}


function limpiarError(id) {

    const elemento = obtenerElemento(id);

    elemento.textContent = "";

    elemento.hidden = true;

}


/* ==========================================
   22. VENTANAS DE MENSAJES Y ÉXITO
========================================== */

function mostrarMensaje(titulo, mensaje, exito = false) {

    obtenerElemento("profileSuccessTitle")
        .textContent = titulo;


    obtenerElemento("profileSuccessMessage")
        .textContent = mensaje;


    // Las celebraciones solo aparecen si
    // la operación se realizó correctamente.

    profileSuccessModal.classList.toggle(

        "profile-success-modal",

        exito

    );


    profileSuccessModal.querySelector(

        ".profile-success-check"

    ).hidden = !exito;


    profileSuccessModal.querySelector(

        ".profile-success-celebration"

    ).hidden = !exito;


    if (!profileSuccessModal.open) {

        profileSuccessModal.showModal();

    }

}


function mostrarExito(titulo, mensaje) {

    mostrarMensaje(titulo, mensaje, true);

}


/* ==========================================
   23. VENTANA DE CONFIRMACIÓN
========================================== */

function solicitarConfirmacion(

    titulo,

    mensaje,

    accion,

    textoBoton = "Confirmar"

) {

    obtenerElemento("profileConfirmationTitle")
        .textContent = titulo;


    obtenerElemento("profileConfirmationMessage")
        .textContent = mensaje;


    obtenerElemento("profileConfirmAction")
        .textContent = textoBoton;


    accionPendiente = accion;


    profileConfirmationModal.showModal();


    obtenerElemento("profileCancelAction").focus();

}


function confirmarAccion() {

    const accion = accionPendiente;

    accionPendiente = null;


    profileConfirmationModal.close();


    if (typeof accion === "function") {

        accion();

    }

}


function cancelarAccion() {

    accionPendiente = null;

    profileConfirmationModal.close();

}


/* ==========================================
   24. CERRAR SESIÓN
========================================== */

function solicitarCierreSesion() {

    solicitarConfirmacion(

        "¿Nos despedimos por hoy?",

        "Tus granitos te estarán esperando. ¡Nos vemos en tu próxima taza!",

        function () {

            // Regresar a la pantalla de inicio.

            salirDeCOFFI();

        },

        "Cerrar sesión"

    );

}


/* ==========================================
   25. ACTUALIZAR TODA LA PANTALLA
========================================== */

function actualizarPerfil() {

    actualizarIdentidad();

    actualizarEstadisticas();

    actualizarFotografia();

    actualizarTarjeta();

    mostrarLogros();

    actualizarPreferencias();

}

/* ==========================================
   25.1 CONSULTAR TARJETA RFID REAL
========================================== */

async function cargarTarjetaRFID() {

    const boton =
        obtenerElemento("manageCardButton");


    // Desactivar mientras se consulta.

    boton.disabled = true;


    try {

        // Consultar la tarjeta del estudiante.

        const resultado = await solicitarAPI(

            "/api/estudiantes/tarjeta",

            "GET",

            null,

            true

        );


        // Comprobar si tiene una tarjeta activa.

        estudiante.tarjeta = resultado.vinculada

            ? resultado.tarjeta.codigo

            : null;


        // Actualizar el diseño existente.

        actualizarTarjeta();


        // Habilitar la administración RFID.

        boton.disabled = false;

        boton.removeAttribute("title");


    } catch (error) {

        if (!obtenerToken()) {

            salirDeCOFFI();

            return;

        }


        // Evitar mostrar información incorrecta.

        digitalCardNumber.textContent =
            "NO DISPONIBLE";

        profileCardStatusText.textContent =
            "No fue posible consultar la tarjeta";

        boton.disabled = true;

        boton.title =
            "Actualiza la página para consultar nuevamente.";


        console.error(error.message);

    }

}

/* ==========================================
   26. CONSULTAR PERFIL REAL DEL ESTUDIANTE
========================================== */

async function cargarPerfil() {

    // Esperar la validación de la sesión.

    const usuario = await sesionEstudiante;

    if (!usuario) {

        return false;

    }


    try {

        // Consultar la información desde Python.

        const resultado = await solicitarAPI(

            "/api/estudiantes/dashboard",

            "GET",

            null,

            true

        );


        // ==================================
        // DATOS PERSONALES
        // ==================================

        estudiante.nombre = resultado.nombre;

        estudiante.matricula = resultado.matricula;

        estudiante.correo = resultado.correo;

        estudiante.carrera = resultado.carrera;

        estudiante.institucion = resultado.institucion;

        estudiante.correoVerificado =
            usuario.correo_verificado;


        // ==================================
        // ESTADÍSTICAS REALES
        // ==================================

        estudiante.puntos =
            Number(resultado.puntos);

        estudiante.racha =
            resultado.racha_actual;

        estudiante.compras =
            resultado.total_compras;

        estudiante.canjes =
            resultado.total_canjes;

        estudiante.puntosAcumulados =
            Number(resultado.puntos_acumulados);

        estudiante.mejorRacha =
            resultado.mejor_racha;


        // ==================================
        // ACTUALIZAR EL PERFIL Y LOS LOGROS
        // ==================================

        actualizarIdentidad();

        actualizarEstadisticas();

        actualizarFotografia();

        mostrarLogros();

        actualizarPreferencias();


        // ==================================
        // FUNCIONES PENDIENTES DE CONECTAR
        // ==================================

// Consultar la tarjeta real del estudiante.

        await cargarTarjetaRFID();


    // Desactivar operaciones que todavía
    // utilizan datos simulados.

    const botonesPendientes = [

        "editPersonalDataButton",

        "changePasswordButton"

    ];


    // Habilitar el código QR real.

    obtenerElemento("showQRButton").disabled = false;

    obtenerElemento("showQRButton").removeAttribute("title");

        botonesPendientes.forEach(id => {

            const boton = obtenerElemento(id);

            if (boton) {

                boton.disabled = true;

                boton.title =
                    "Función pendiente de conexión.";

            }

        });


        console.log(
            "Perfil real de COFFI cargado correctamente."
        );

        return true;


    } catch (error) {

        // Regresar al login si expiró la sesión.

        if (!obtenerToken()) {

            salirDeCOFFI();

            return false;

        }


        console.error(error.message);


        // Evitar mostrar estadísticas incorrectas.

        profileTotalPoints.textContent = "—";

        profileCurrentStreak.textContent = "—";

        profileTotalPurchases.textContent = "—";

        profileTotalRedemptions.textContent = "—";


        mostrarMensaje(

            "No pudimos cargar tu perfil",

            "Comprueba la conexión con el servidor."

        );

        return false;

    }

}

/* ==========================================
   29. EVENTOS DE LOS BOTONES
========================================== */

function inicializarEventos() {

    // Cambiar fotografía.

    changeAvatarButton.addEventListener(

        "click",

        () => profileAvatarInput.click()

    );


    profileAvatarInput.addEventListener(

        "change",

        cambiarFotografia

    );


    // Mostrar código QR.

    obtenerElemento("showQRButton")
        .addEventListener(

            "click",

            mostrarCodigoQR

        );


    // Administrar tarjeta RFID.

    obtenerElemento("manageCardButton")
        .addEventListener(

            "click",

            abrirTarjetaRFID

        );


    obtenerElemento("linkRFIDForm")
        .addEventListener(

            "submit",

            vincularTarjeta

        );


    obtenerElemento("unlinkRFIDButton")
        .addEventListener(

            "click",

            solicitarDesvinculacion

        );


    // Editar datos personales.

    obtenerElemento("editPersonalDataButton")
        .addEventListener(

            "click",

            abrirDatosPersonales

        );


    obtenerElemento("personalDataForm")
        .addEventListener(

            "submit",

            guardarDatosPersonales

        );


    // Cambiar contraseña.

    obtenerElemento("changePasswordButton")
        .addEventListener(

            "click",

            abrirCambioContrasena

        );


    obtenerElemento("changePasswordForm")
        .addEventListener(

            "submit",

            cambiarContrasena

        );


    // Preferencias.

    [

        "rewardNotifications",

        "streakNotifications",

        "profileAnimations"

    ].forEach(id => {

        obtenerElemento(id).addEventListener(

            "change",

            guardarPreferencias

        );

    });


    // Confirmaciones.

    obtenerElemento("profileConfirmAction")
        .addEventListener(

            "click",

            confirmarAccion

        );


    obtenerElemento("profileCancelAction")
        .addEventListener(

            "click",

            cancelarAccion

        );


    // Cancelar confirmación con Escape.

    profileConfirmationModal.addEventListener(

        "cancel",

        () => {

            accionPendiente = null;

        }

    );


    // Botones para cerrar ventanas emergentes.

    document.querySelectorAll(

        "[data-close-modal]"

    ).forEach(boton => {

        boton.addEventListener("click", () => {

            const ventana = obtenerElemento(

                boton.dataset.closeModal

            );

            if (ventana && ventana.open) {

                ventana.close();

            }

        });

    });


    // Limpiar contraseñas al cerrar su ventana.

    changePasswordModal.addEventListener(

        "close",

        () => {

            obtenerElemento("changePasswordForm")
                .reset();

        }

    );


    // Cerrar sesión desde el perfil.

    obtenerElemento("profileLogoutButton")
        .addEventListener(

            "click",

            solicitarCierreSesion

        );


    // Cerrar sesión desde el menú lateral.

    const enlaceCerrarSesion =
        document.querySelector(

            ".sidebar-bottom a"

        );


    if (enlaceCerrarSesion) {

        enlaceCerrarSesion.addEventListener(

            "click",

            evento => {

                evento.preventDefault();

                solicitarCierreSesion();

            }

        );

    }

}

/* ==========================================
   30. INICIALIZAR LA PANTALLA
========================================== */

document.addEventListener(

    "DOMContentLoaded",

    async function () {

        // Preparar el catálogo de carreras.

        cargarCarreras();


        // Mantener desactivadas las operaciones
        // pendientes mientras se consulta el perfil.

        [

            "manageCardButton",

            "showQRButton",

            "editPersonalDataButton",

            "changePasswordButton"

        ].forEach(id => {

            const boton = obtenerElemento(id);

            if (boton) boton.disabled = true;

        });


        // Activar los eventos de la pantalla.

        inicializarEventos();


        // Consultar la información real.

        await cargarPerfil();

    }

);
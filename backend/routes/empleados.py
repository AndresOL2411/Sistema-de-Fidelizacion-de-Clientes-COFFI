
# =============================================
# SISTEMA COFFI
# RUTAS DEL MODULO DE EMPLEADOS
# =============================================

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import text
from sqlalchemy.orm import Session
from decimal import Decimal

from backend.database.conexion import obtener_db
from backend.seguridad.dependencias import requerir_empleado

from backend.schemas.autenticacion import UsuarioAutenticado
from uuid import uuid4

from backend.schemas.empleados import (
    PerfilEmpleado,
    SolicitudQR,
    EstudianteQR,
    SolicitudCompra,
    RespuestaCompra,
    VentaHistorial,
    RecompensaDisponible,
    SolicitudCanje,
    RespuestaCanje,
    RespuestaEntrega, 
    CanjePendiente
)

# =============================================
# CONFIGURAR EL ROUTER
# =============================================

router = APIRouter(
    prefix="/api/empleados",
    tags=["Empleados"]
)


# =============================================
# CONSULTAR PERFIL DEL EMPLEADO
# =============================================

@router.get(
    "/mi-perfil",
    response_model=PerfilEmpleado
)
def consultar_perfil_empleado(
    usuario: UsuarioAutenticado = Depends(requerir_empleado),
    db: Session = Depends(obtener_db)
):

    resultado = db.execute(text("""
        SELECT
            E.EmpleadoID AS empleado_id,
            U.Nombre AS nombre,
            U.Correo AS correo,
            E.Puesto AS puesto,
            C.CafeteriaID AS cafeteria_id,
            C.Nombre AS cafeteria,
            C.Ubicacion AS ubicacion
        FROM Empleados E
        INNER JOIN Usuarios U
            ON E.UsuarioID = U.UsuarioID
        INNER JOIN Cafeterias C
            ON E.CafeteriaID = C.CafeteriaID
        WHERE E.UsuarioID = :usuario_id
          AND C.Activa = 1
    """), {
        "usuario_id": usuario.usuario_id
    }).mappings().first()

    if resultado is None:
        raise HTTPException(
            status_code=404,
            detail="No se encontró el empleado o su cafetería."
        )

    return PerfilEmpleado(**dict(resultado))


# =============================================
# VALIDAR QR DE UN ESTUDIANTE
# =============================================

@router.post(
    "/validar-qr",
    response_model=EstudianteQR
)
def validar_qr(
    datos: SolicitudQR,
    usuario: UsuarioAutenticado = Depends(requerir_empleado),
    db: Session = Depends(obtener_db)
):

    identificador = datos.identificador.strip()

    if not identificador.startswith("COFFI:"):
        raise HTTPException(
            status_code=400,
            detail="El código QR no pertenece a COFFI."
        )

    matricula = identificador[len("COFFI:"):].strip()

    if not matricula.isdigit() or len(matricula) != 8:
        raise HTTPException(
            status_code=400,
            detail="La matrícula del QR no es válida."
        )

    empleado = db.execute(text("""
        SELECT
            E.EmpleadoID,
            E.CafeteriaID,
            C.Nombre AS Cafeteria
        FROM Empleados E
        INNER JOIN Cafeterias C
            ON E.CafeteriaID = C.CafeteriaID
        WHERE E.UsuarioID = :usuario_id
          AND C.Activa = 1
    """), {
        "usuario_id": usuario.usuario_id
    }).mappings().first()

    if empleado is None:
        raise HTTPException(
            status_code=404,
            detail="No se encontró una cafetería activa para el empleado."
        )

    estudiante = db.execute(text("""
        SELECT
            E.EstudianteID,
            U.Nombre,
            E.Matricula,
            E.Carrera,
            COALESCE(SUM(M.Puntos), 0) AS PuntosDisponibles
        FROM Estudiantes E
        INNER JOIN Usuarios U
            ON E.UsuarioID = U.UsuarioID
        LEFT JOIN Movimientos M
            ON E.EstudianteID = M.EstudianteID
        WHERE E.Matricula = :matricula
          AND U.Activo = 1
        GROUP BY
            E.EstudianteID,
            U.Nombre,
            E.Matricula,
            E.Carrera
    """), {
        "matricula": matricula
    }).mappings().first()

    if estudiante is None:
        raise HTTPException(
            status_code=404,
            detail="No encontramos un estudiante con esa matrícula."
        )

    return EstudianteQR(
        estudiante_id=estudiante["EstudianteID"],
        nombre=estudiante["Nombre"],
        matricula=estudiante["Matricula"],
        carrera=estudiante["Carrera"],
        puntos_disponibles=estudiante["PuntosDisponibles"],
        cafeteria_empleado=empleado["Cafeteria"]
    )


# =============================================
# REGISTRAR COMPRA Y GENERAR PUNTOS
# =============================================

@router.post(
    "/registrar-compra",
    response_model=RespuestaCompra
)
def registrar_compra(
    datos: SolicitudCompra,
    usuario: UsuarioAutenticado = Depends(requerir_empleado),
    db: Session = Depends(obtener_db)
):

    # 1. Validar QR

    identificador = datos.identificador.strip()

    if not identificador.startswith("COFFI:"):
        raise HTTPException(
            status_code=400,
            detail="El código QR no pertenece a COFFI."
        )

    matricula = identificador[len("COFFI:"):].strip()

    if not matricula.isdigit() or len(matricula) != 8:
        raise HTTPException(
            status_code=400,
            detail="La matrícula del QR no es válida."
        )

    # 2. Obtener cafetería y empleado

    empleado = db.execute(text("""
        SELECT
            E.EmpleadoID,
            E.CafeteriaID
        FROM Empleados E
        INNER JOIN Cafeterias C
            ON E.CafeteriaID = C.CafeteriaID
        WHERE E.UsuarioID = :usuario_id
          AND C.Activa = 1
    """), {
        "usuario_id": usuario.usuario_id
    }).mappings().first()

    if empleado is None:
        raise HTTPException(
            status_code=404,
            detail="No se encontró una cafetería activa para el empleado."
        )

    # 3. Buscar estudiante

    estudiante = db.execute(text("""
        SELECT
            E.EstudianteID,
            U.Nombre,
            E.Matricula
        FROM Estudiantes E
        INNER JOIN Usuarios U
            ON E.UsuarioID = U.UsuarioID
        WHERE E.Matricula = :matricula
          AND U.Activo = 1
    """), {
        "matricula": matricula
    }).mappings().first()

    if estudiante is None:
        raise HTTPException(
            status_code=404,
            detail="No se encontró al estudiante."
        )

    # 4. Calcular puntos
    # Cada $10 equivale a 1 punto.

    importe = Decimal(str(datos.importe))
    puntos = importe / Decimal("10")

    # 5. Registrar compra y movimiento

    try:

        resultado = db.execute(text("""
            INSERT INTO Compras (
                EstudianteID,
                TarjetaID,
                EmpleadoID,
                CafeteriaID,
                Importe,
                MetodoIdentificacion
            )
            OUTPUT INSERTED.CompraID
            VALUES (
                :estudiante_id,
                NULL,
                :empleado_id,
                :cafeteria_id,
                :importe,
                'QR'
            )
        """), {
            "estudiante_id": estudiante["EstudianteID"],
            "empleado_id": empleado["EmpleadoID"],
            "cafeteria_id": empleado["CafeteriaID"],
            "importe": importe
        })

        compra_id = resultado.scalar_one()

        db.execute(text("""
            INSERT INTO Movimientos (
                EstudianteID,
                CompraID,
                Tipo,
                Puntos,
                Descripcion
            )
            VALUES (
                :estudiante_id,
                :compra_id,
                'Ganado',
                :puntos,
                :descripcion
            )
        """), {
            "estudiante_id": estudiante["EstudianteID"],
            "compra_id": compra_id,
            "puntos": puntos,
            "descripcion": f"Compra de ${importe} MXN. Regla: $10 = 1 punto."
        })

        db.commit()

    except Exception:
        db.rollback()
        raise

    # 6. Consultar saldo actualizado

    saldo = db.execute(text("""
        SELECT COALESCE(SUM(Puntos), 0)
        FROM Movimientos
        WHERE EstudianteID = :estudiante_id
    """), {
        "estudiante_id": estudiante["EstudianteID"]
    }).scalar_one()

    # 7. Devolver resultado

    return RespuestaCompra(
        compra_id=compra_id,
        estudiante=estudiante["Nombre"],
        matricula=estudiante["Matricula"],
        importe=importe,
        puntos_ganados=puntos,
        puntos_disponibles=saldo
    )

# =============================================
# CONSULTAR HISTORIAL DE VENTAS
# =============================================

@router.get(
    "/historial-ventas",
    response_model=list[VentaHistorial]
)
def consultar_historial_ventas(

    usuario: UsuarioAutenticado = Depends(
        requerir_empleado
    ),

    db: Session = Depends(obtener_db)

):

    # Consultar las compras realizadas
    # por el empleado que inició sesión.

    resultado = db.execute(text("""

        SELECT TOP 100

            C.CompraID AS compra_id,

            U.Nombre AS estudiante,

            E.Matricula AS matricula,

            C.Importe AS importe,

            C.Fecha AS fecha,

            C.MetodoIdentificacion AS metodo_identificacion

        FROM Compras C

        INNER JOIN Estudiantes E
            ON C.EstudianteID = E.EstudianteID

        INNER JOIN Usuarios U
            ON E.UsuarioID = U.UsuarioID

        INNER JOIN Empleados EMP
            ON C.EmpleadoID = EMP.EmpleadoID

        WHERE EMP.UsuarioID = :usuario_id

        ORDER BY
            C.Fecha DESC,
            C.CompraID DESC

    """), {

        "usuario_id": usuario.usuario_id

    }).mappings().all()


    # Devolver las ventas encontradas.

    return [

        VentaHistorial(**dict(venta))

        for venta in resultado

    ]


# =============================================
# CONSULTAR RECOMPENSAS DISPONIBLES
# =============================================

@router.get(
    "/recompensas",
    response_model=list[RecompensaDisponible]
)
def consultar_recompensas(

    usuario: UsuarioAutenticado = Depends(
        requerir_empleado
    ),

    db: Session = Depends(obtener_db)

):

    # 1. Buscar las recompensas de la cafetería
    # del empleado que inició sesión.

    resultado = db.execute(text("""

        SELECT

            R.RecompensaID AS recompensa_id,

            R.Nombre AS nombre,

            R.Descripcion AS descripcion,

            R.PuntosNecesarios AS puntos_necesarios,

            R.Imagen AS imagen

        FROM Recompensas R

        INNER JOIN Empleados E
            ON R.CafeteriaID = E.CafeteriaID

        INNER JOIN Cafeterias C
            ON E.CafeteriaID = C.CafeteriaID

        WHERE E.UsuarioID = :usuario_id

          AND C.Activa = 1

          AND R.Disponible = 1

        ORDER BY R.PuntosNecesarios ASC

    """), {

        "usuario_id": usuario.usuario_id

    }).mappings().all()


    # 2. Devolver las recompensas.

    return [

        RecompensaDisponible(**dict(recompensa))

        for recompensa in resultado

    ]


# =============================================
# REGISTRAR CANJE DE RECOMPENSA
# =============================================

@router.post(
    "/registrar-canje",
    response_model=RespuestaCanje
)
def registrar_canje(

    datos: SolicitudCanje,

    usuario: UsuarioAutenticado = Depends(
        requerir_empleado
    ),

    db: Session = Depends(obtener_db)

):

    # ======================================
    # 1. VALIDAR EL QR
    # ======================================

    identificador = datos.identificador.strip()

    if not identificador.startswith("COFFI:"):
        raise HTTPException(
            status_code=400,
            detail="El código QR no pertenece a COFFI."
        )

    matricula = identificador[len("COFFI:"):].strip()

    if not matricula.isdigit() or len(matricula) != 8:
        raise HTTPException(
            status_code=400,
            detail="La matrícula no es válida."
        )

    # ======================================
    # 2. IDENTIFICAR AL EMPLEADO
    # ======================================

    empleado = db.execute(text("""
        SELECT
            E.EmpleadoID,
            E.CafeteriaID
        FROM Empleados E
        INNER JOIN Cafeterias C
            ON E.CafeteriaID = C.CafeteriaID
        WHERE E.UsuarioID = :usuario_id
          AND C.Activa = 1
    """), {
        "usuario_id": usuario.usuario_id
    }).mappings().first()

    if empleado is None:
        raise HTTPException(
            status_code=404,
            detail="No se encontró una cafetería activa para el empleado."
        )

    # ======================================
    # 3. BUSCAR AL ESTUDIANTE
    # ======================================

    estudiante = db.execute(text("""
        SELECT
            E.EstudianteID,
            U.Nombre,
            E.Matricula
        FROM Estudiantes E WITH (UPDLOCK, HOLDLOCK)
        INNER JOIN Usuarios U
            ON E.UsuarioID = U.UsuarioID
        WHERE E.Matricula = :matricula
          AND U.Activo = 1
    """), {
        "matricula": matricula
    }).mappings().first()

    if estudiante is None:
        raise HTTPException(
            status_code=404,
            detail="No se encontró al estudiante."
        )

    # ======================================
    # 4. CONSULTAR LA RECOMPENSA
    # ======================================

    recompensa = db.execute(text("""
        SELECT
            R.RecompensaID,
            R.Nombre,
            R.PuntosNecesarios
        FROM Recompensas R
        WHERE R.RecompensaID = :recompensa_id
          AND R.CafeteriaID = :cafeteria_id
          AND R.Disponible = 1
    """), {
        "recompensa_id": datos.recompensa_id,
        "cafeteria_id": empleado["CafeteriaID"]
    }).mappings().first()

    if recompensa is None:
        raise HTTPException(
            status_code=404,
            detail="La recompensa no existe o no está disponible en esta cafetería."
        )

    # ======================================
    # 5. CONSULTAR LOS PUNTOS DEL ESTUDIANTE
    # ======================================

    saldo = db.execute(text("""
        SELECT COALESCE(SUM(Puntos), 0)
        FROM Movimientos
        WHERE EstudianteID = :estudiante_id
    """), {
        "estudiante_id": estudiante["EstudianteID"]
    }).scalar_one()

    puntos_necesarios = Decimal(
        str(recompensa["PuntosNecesarios"])
    )

    saldo = Decimal(str(saldo))

    # ======================================
    # 6. COMPROBAR QUE TENGA PUNTOS SUFICIENTES
    # ======================================

    if saldo < puntos_necesarios:
        raise HTTPException(
            status_code=400,
            detail="El estudiante no tiene puntos suficientes."
        )

    # ======================================
    # 7. REGISTRAR EL CANJE
    # ======================================

    codigo = uuid4().hex[:12].upper()

    try:

        resultado = db.execute(text("""
            INSERT INTO Canjes (
                EstudianteID,
                RecompensaID,
                CodigoCanje,
                PuntosUtilizados,
                Estado
            )
            OUTPUT INSERTED.CanjeID
            VALUES (
                :estudiante_id,
                :recompensa_id,
                :codigo,
                :puntos,
                'Pendiente'
            )
        """), {
            "estudiante_id": estudiante["EstudianteID"],
            "recompensa_id": recompensa["RecompensaID"],
            "codigo": codigo,
            "puntos": puntos_necesarios
        })

        canje_id = resultado.scalar_one()

        # ==================================
        # 8. DESCONTAR LOS PUNTOS
        # ==================================

        db.execute(text("""
            INSERT INTO Movimientos (
                EstudianteID,
                CanjeID,
                Tipo,
                Puntos,
                Descripcion
            )
            VALUES (
                :estudiante_id,
                :canje_id,
                'Utilizado',
                :puntos,
                :descripcion
            )
        """), {
            "estudiante_id": estudiante["EstudianteID"],
            "canje_id": canje_id,
            "puntos": -puntos_necesarios,
            "descripcion": (
                f"Canje de recompensa: {recompensa['Nombre']}"
            )
        })

        # Confirmar las dos operaciones juntas.

        db.commit()

    except Exception:
        db.rollback()
        raise

    # ======================================
    # 9. CONSULTAR EL SALDO ACTUALIZADO
    # ======================================

    saldo_actual = db.execute(text("""
        SELECT COALESCE(SUM(Puntos), 0)
        FROM Movimientos
        WHERE EstudianteID = :estudiante_id
    """), {
        "estudiante_id": estudiante["EstudianteID"]
    }).scalar_one()

    # ======================================
    # 10. DEVOLVER EL RESULTADO
    # ======================================

    return RespuestaCanje(

        canje_id=canje_id,

        codigo_canje=codigo,

        estudiante=estudiante["Nombre"],

        matricula=estudiante["Matricula"],

        recompensa=recompensa["Nombre"],

        puntos_utilizados=puntos_necesarios,

        puntos_disponibles=saldo_actual,

        estado="Pendiente"

    )


# ==========================================
# ENTREGAR RECOMPENSA
# ==========================================

@router.post("/entregar-recompensa", response_model=RespuestaEntrega)
def entregar_recompensa(
    codigo_canje: str,
    usuario: UsuarioAutenticado = Depends(requerir_empleado),
    db: Session = Depends(obtener_db)
):

    # 1. Buscar al empleado y su cafetería
    empleado = db.execute(text("""
        SELECT
            E.EmpleadoID,
            E.CafeteriaID
        FROM Empleados E
        INNER JOIN Cafeterias C
            ON C.CafeteriaID = E.CafeteriaID
        WHERE E.UsuarioID = :usuario_id
          AND C.Activa = 1
    """), {
        "usuario_id": usuario.usuario_id
    }).mappings().first()

    if not empleado:
        raise HTTPException(
            status_code=404,
            detail="No se encontró el empleado o su cafetería está inactiva."
        )

    try:

        # 2. Buscar el canje pendiente
        canje = db.execute(text("""
            SELECT
                C.CanjeID,
                C.CodigoCanje,
                C.PuntosUtilizados,
                C.Estado,
                E.EstudianteID,
                E.Matricula,
                U.Nombre,
                R.Nombre AS Recompensa
            FROM Canjes C WITH (UPDLOCK, HOLDLOCK)
            INNER JOIN Estudiantes E
                ON E.EstudianteID = C.EstudianteID
            INNER JOIN Usuarios U
                ON U.UsuarioID = E.UsuarioID
            INNER JOIN Recompensas R
                ON R.RecompensaID = C.RecompensaID
            WHERE C.CodigoCanje = :codigo
              AND C.Estado = 'Pendiente'
              AND R.CafeteriaID = :cafeteria_id
        """), {
            "codigo": codigo_canje,
            "cafeteria_id": empleado["CafeteriaID"]
        }).mappings().first()

        if not canje:
            raise HTTPException(
                status_code=404,
                detail="El canje no existe, ya fue entregado o no pertenece a esta cafetería."
            )

        # 3. Actualizar el canje como entregado
        resultado = db.execute(text("""
            UPDATE Canjes
            SET
                Estado = 'Entregado',
                EmpleadoID = :empleado_id,
                FechaEntrega = SYSDATETIME()
            OUTPUT
                INSERTED.FechaEntrega
            WHERE CanjeID = :canje_id
              AND Estado = 'Pendiente'
        """), {
            "empleado_id": empleado["EmpleadoID"],
            "canje_id": canje["CanjeID"]
        }).first()

        if not resultado:
            raise HTTPException(
                status_code=409,
                detail="El canje ya no está pendiente."
            )

        # 4. Guardar los cambios
        db.commit()

        # 5. Devolver la información de la entrega
        return RespuestaEntrega(
            canje_id=canje["CanjeID"],
            codigo_canje=canje["CodigoCanje"],
            estudiante=canje["Nombre"],
            matricula=canje["Matricula"],
            recompensa=canje["Recompensa"],
            puntos_utilizados=canje["PuntosUtilizados"],
            estado="Entregado",
            fecha_entrega=resultado[0]
        )

    except Exception:
        db.rollback()
        raise

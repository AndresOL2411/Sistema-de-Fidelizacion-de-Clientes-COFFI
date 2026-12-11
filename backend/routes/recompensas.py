# =========================================
# COFFI - RUTAS DE RECOMPENSAS Y CANJES
# Archivo: routes/recompensas.py
# =========================================


# =========================================
# 1. IMPORTACIONES
# =========================================

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import text
from sqlalchemy.orm import Session
from decimal import Decimal

from backend.database.conexion import obtener_db

from backend.seguridad.dependencias import requerir_estudiante

from backend.schemas.autenticacion import UsuarioAutenticado

from backend.schemas.recompensas import (
    RecompensaEstudiante,
    CatalogoRecompensas,
    SolicitudCanje,
    CanjeEstudiante,
    HistorialCanjes,
    RespuestaCanje
)


# =========================================
# 2. CONFIGURACIÓN DE LAS RUTAS
# =========================================

router = APIRouter(
    prefix="/api/estudiantes",
    tags=["Recompensas y canjes"]
)


# =========================================
# 3. IDENTIFICAR AL ESTUDIANTE
# =========================================

def obtener_id_estudiante(
    db: Session,
    usuario_id: int
):

    resultado = db.execute(
        text("""
            SELECT EstudianteID
            FROM Estudiantes
            WHERE UsuarioID = :usuario_id
        """),
        {"usuario_id": usuario_id}
    ).scalar_one_or_none()

    if resultado is None:

        raise HTTPException(
            status_code=404,
            detail="Estudiante no encontrado."
        )

    return resultado


# =========================================
# 4. CONSULTAR SALDO REAL
# =========================================

def consultar_saldo(
    db: Session,
    estudiante_id: int
):

    saldo = db.execute(
        text("""
            SELECT COALESCE(SUM(Puntos), 0)
            FROM Movimientos
            WHERE EstudianteID = :estudiante_id
        """),
        {"estudiante_id": estudiante_id}
    ).scalar_one()

    return Decimal(str(saldo))


# =========================================
# 5. CONSULTAR CATÁLOGO DE RECOMPENSAS
# =========================================

@router.get(
    "/recompensas",
    response_model=CatalogoRecompensas
)
def consultar_recompensas(

    usuario: UsuarioAutenticado = Depends(
        requerir_estudiante
    ),

    db: Session = Depends(obtener_db)

):

    # Identificar al estudiante autenticado.

    estudiante_id = obtener_id_estudiante(
        db,
        usuario.usuario_id
    )


    # Consultar sus puntos disponibles.

    saldo = consultar_saldo(
        db,
        estudiante_id
    )


    # Obtener las recompensas disponibles.

    resultados = db.execute(
        text("""
            SELECT
                R.RecompensaID AS recompensa_id,
                R.Nombre AS nombre,
                R.Descripcion AS descripcion,
                R.PuntosNecesarios AS puntos,
                C.CafeteriaID AS cafeteria_id,
                C.Nombre AS cafeteria,
                R.Imagen AS imagen

            FROM Recompensas R

            INNER JOIN Cafeterias C
                ON R.CafeteriaID = C.CafeteriaID

            WHERE R.Disponible = 1
                AND C.Activa = 1

            ORDER BY R.PuntosNecesarios ASC
        """)
    ).mappings().all()


    # Preparar la respuesta.

    return CatalogoRecompensas(

        puntos_disponibles=saldo,

        recompensas=[
            RecompensaEstudiante(**dict(fila))
            for fila in resultados
        ]

    )


# =========================================
# 6. CONSULTAR HISTORIAL DE CANJES
# =========================================

@router.get(
    "/canjes",
    response_model=HistorialCanjes
)
def consultar_canjes(

    usuario: UsuarioAutenticado = Depends(
        requerir_estudiante
    ),

    db: Session = Depends(obtener_db)

):

    estudiante_id = obtener_id_estudiante(
        db,
        usuario.usuario_id
    )


    # Consultar únicamente los canjes
    # del estudiante autenticado.

    resultados = db.execute(
        text("""
            SELECT
                CA.CanjeID AS canje_id,
                R.RecompensaID AS recompensa_id,
                R.Nombre AS nombre,
                C.Nombre AS cafeteria,
                CA.PuntosUtilizados AS puntos,
                CA.CodigoCanje AS codigo_canje,
                CA.Estado AS estado,
                CA.FechaCanje AS fecha

            FROM Canjes CA

            INNER JOIN Recompensas R
                ON CA.RecompensaID = R.RecompensaID

            INNER JOIN Cafeterias C
                ON R.CafeteriaID = C.CafeteriaID

            WHERE CA.EstudianteID = :estudiante_id

            ORDER BY
                CA.FechaCanje DESC,
                CA.CanjeID DESC
        """),
        {"estudiante_id": estudiante_id}
    ).mappings().all()


    return HistorialCanjes(

        canjes=[
            CanjeEstudiante(**dict(fila))
            for fila in resultados
        ]

    )


# =========================================
# 7. REGISTRAR UN CANJE REAL
# =========================================

@router.post(
    "/canjes",
    response_model=RespuestaCanje,
    status_code=201
)
def registrar_canje(

    datos: SolicitudCanje,

    usuario: UsuarioAutenticado = Depends(
        requerir_estudiante
    ),

    db: Session = Depends(obtener_db)

):

    try:

        # =================================
        # 8. IDENTIFICAR Y BLOQUEAR ESTUDIANTE
        # =================================

        # El bloqueo evita que dos solicitudes
        # gasten simultáneamente el mismo saldo.

        estudiante_id = db.execute(
            text("""
                SELECT EstudianteID

                FROM Estudiantes
                    WITH (UPDLOCK, HOLDLOCK)

                WHERE UsuarioID = :usuario_id
            """),
            {"usuario_id": usuario.usuario_id}
        ).scalar_one_or_none()


        if estudiante_id is None:

            raise HTTPException(
                status_code=404,
                detail="Estudiante no encontrado."
            )


        # =================================
        # 9. VERIFICAR LA RECOMPENSA
        # =================================

        recompensa = db.execute(
            text("""
                SELECT
                    R.RecompensaID,
                    R.Nombre,
                    R.PuntosNecesarios,
                    C.Nombre AS Cafeteria

                FROM Recompensas R

                INNER JOIN Cafeterias C
                    ON R.CafeteriaID = C.CafeteriaID

                WHERE R.RecompensaID = :recompensa_id
                    AND R.Disponible = 1
                    AND C.Activa = 1
            """),
            {
                "recompensa_id":
                    datos.recompensa_id
            }
        ).mappings().first()


        if recompensa is None:

            raise HTTPException(
                status_code=404,
                detail="Recompensa no disponible."
            )


        # =================================
        # 10. COMPROBAR PUNTOS DISPONIBLES
        # =================================

        saldo = consultar_saldo(
            db,
            estudiante_id
        )

        costo = Decimal(
            str(recompensa["PuntosNecesarios"])
        )


        if saldo < costo:

            raise HTTPException(
                status_code=409,
                detail="No tienes suficientes puntos."
            )


        # =================================
        # 11. REGISTRAR EL CANJE
        # =================================

        # El canje queda pendiente hasta que
        # un empleado entregue la recompensa.

        nuevo_canje = db.execute(
            text("""
                INSERT INTO Canjes (

                    EstudianteID,
                    RecompensaID,
                    PuntosUtilizados,
                    Estado

                )

                OUTPUT
                    INSERTED.CanjeID AS canje_id,
                    INSERTED.CodigoCanje AS codigo_canje,
                    INSERTED.FechaCanje AS fecha

                VALUES (

                    :estudiante_id,
                    :recompensa_id,
                    :puntos,
                    'Pendiente'

                )
            """),
            {
                "estudiante_id": estudiante_id,
                "recompensa_id": datos.recompensa_id,
                "puntos": costo
            }
        ).mappings().one()


        # =================================
        # 12. DESCONTAR LOS PUNTOS
        # =================================

        # Los puntos utilizados se registran
        # como un movimiento negativo.

        db.execute(
            text("""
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
            """),
            {
                "estudiante_id": estudiante_id,

                "canje_id":
                    nuevo_canje["canje_id"],

                "puntos": -costo,

                "descripcion":
                    f"Canje de {recompensa['Nombre']}"
            }
        )


        # =================================
        # 13. CONSULTAR EL NUEVO SALDO
        # =================================

        nuevo_saldo = consultar_saldo(
            db,
            estudiante_id
        )


        # =================================
        # 14. PREPARAR LA RESPUESTA
        # =================================

        respuesta = RespuestaCanje(

            mensaje="Canje realizado correctamente.",

            puntos_disponibles=nuevo_saldo,

            canje=CanjeEstudiante(

                canje_id=nuevo_canje["canje_id"],

                recompensa_id=datos.recompensa_id,

                nombre=recompensa["Nombre"],

                cafeteria=recompensa["Cafeteria"],

                puntos=costo,

                codigo_canje=nuevo_canje["codigo_canje"],

                estado="Pendiente",

                fecha=nuevo_canje["fecha"]

            )

        )


        # =================================
        # 15. CONFIRMAR LA TRANSACCIÓN
        # =================================

        # Guardar el canje y el descuento juntos.

        db.commit()

        return respuesta


    # =====================================
    # 16. CONTROL DE ERRORES
    # =====================================

    except HTTPException:

        db.rollback()

        raise


    except Exception:

        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="No fue posible registrar el canje."
        )
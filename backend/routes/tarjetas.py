# ==========================================
# 1. IMPORTACIONES
# ==========================================

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import text
from sqlalchemy.orm import Session

from backend.database.conexion import obtener_db

from backend.seguridad.dependencias import (
    requerir_estudiante
)

from backend.schemas.autenticacion import (
    UsuarioAutenticado
)

from backend.schemas.tarjetas import (
    TarjetaEstudiante,
    EstadoTarjeta,
    SolicitudVinculacion,
    RespuestaVinculacion,
    RespuestaDesvinculacion
)


# ==========================================
# 2. CONFIGURACIÓN DEL ROUTER
# ==========================================

router = APIRouter(

    prefix="/api/estudiantes",

    tags=["Tarjetas RFID"]

)


# ==========================================
# 3. OBTENER IDENTIFICADOR DEL ESTUDIANTE
# ==========================================

def obtener_id_estudiante(

    db: Session,

    usuario_id: int,

    bloquear: bool = False

):

    # Bloquear el registro durante las operaciones
    # que modifican la vinculación.

    bloqueo = "WITH (UPDLOCK, HOLDLOCK)" if bloquear else ""

    estudiante_id = db.execute(

        text(f"""
            SELECT EstudianteID
            FROM Estudiantes {bloqueo}
            WHERE UsuarioID = :usuario_id
        """),

        {
            "usuario_id": usuario_id
        }

    ).scalar_one_or_none()


    if estudiante_id is None:

        raise HTTPException(

            status_code=404,

            detail="No se encontró al estudiante."

        )


    return estudiante_id


# ==========================================
# 4. CONSULTAR TARJETA ACTIVA
# ==========================================

def consultar_tarjeta_activa(

    db: Session,

    estudiante_id: int

):

    tarjeta = db.execute(

        text("""
            SELECT
                TarjetaID AS tarjeta_id,
                Codigo AS codigo,
                Estado AS estado,
                FechaVinculacion AS fecha_vinculacion
            FROM Tarjetas
            WHERE EstudianteID = :estudiante_id
              AND Estado = 'Activa'
        """),

        {
            "estudiante_id": estudiante_id
        }

    ).mappings().first()


    return tarjeta


# ==========================================
# 5. GET - CONSULTAR TARJETA DEL ESTUDIANTE
# ==========================================

@router.get(

    "/tarjeta",

    response_model=EstadoTarjeta

)

def consultar_tarjeta(

    usuario: UsuarioAutenticado = Depends(
        requerir_estudiante
    ),

    db: Session = Depends(obtener_db)

):

    estudiante_id = obtener_id_estudiante(

        db,

        usuario.usuario_id

    )


    tarjeta = consultar_tarjeta_activa(

        db,

        estudiante_id

    )


    # El estudiante todavía no tiene tarjeta activa.

    if tarjeta is None:

        return EstadoTarjeta(

            vinculada=False,

            tarjeta=None

        )


    # Devolver la tarjeta vinculada.

    return EstadoTarjeta(

        vinculada=True,

        tarjeta=TarjetaEstudiante(**dict(tarjeta))

    )


# ==========================================
# 6. POST - VINCULAR TARJETA RFID
# ==========================================

@router.post(

    "/tarjeta",

    response_model=RespuestaVinculacion,

    status_code=201

)

def vincular_tarjeta(

    datos: SolicitudVinculacion,

    usuario: UsuarioAutenticado = Depends(
        requerir_estudiante
    ),

    db: Session = Depends(obtener_db)

):

    try:

        # ==================================
        # 6.1 IDENTIFICAR AL ESTUDIANTE
        # ==================================

        estudiante_id = obtener_id_estudiante(

            db,

            usuario.usuario_id,

            bloquear=True

        )


        codigo = datos.codigo.strip().upper()


        if not codigo:

            raise HTTPException(

                status_code=400,

                detail="Ingresa un código de tarjeta válido."

            )


        # ==================================
        # 6.2 COMPROBAR TARJETA EXISTENTE
        # ==================================

        tarjeta_actual = consultar_tarjeta_activa(

            db,

            estudiante_id

        )


        if tarjeta_actual is not None:

            raise HTTPException(

                status_code=409,

                detail="Ya tienes una tarjeta vinculada."

            )


        # ==================================
        # 6.3 BUSCAR LA TARJETA SOLICITADA
        # ==================================

        tarjeta = db.execute(

            text("""
                SELECT
                    TarjetaID,
                    Codigo,
                    Estado,
                    EstudianteID
                FROM Tarjetas WITH (UPDLOCK, HOLDLOCK)
                WHERE Codigo = :codigo
            """),

            {
                "codigo": codigo
            }

        ).mappings().first()


        # Comprobar que exista.

        if tarjeta is None:

            raise HTTPException(

                status_code=404,

                detail="No encontramos esa tarjeta."

            )


        # Comprobar que no esté inactiva.

        if tarjeta["Estado"] == "Inactiva":

            raise HTTPException(

                status_code=409,

                detail="Esta tarjeta se encuentra inactiva."

            )


        # Comprobar que esté disponible.

        if (

            tarjeta["Estado"] != "SinVincular"

            or tarjeta["EstudianteID"] is not None

        ):

            raise HTTPException(

                status_code=409,

                detail="Esta tarjeta ya está vinculada."

            )


        # ==================================
        # 6.4 VINCULAR LA TARJETA
        # ==================================

        tarjeta_vinculada = db.execute(

            text("""
                UPDATE Tarjetas

                SET
                    EstudianteID = :estudiante_id,
                    Estado = 'Activa',
                    FechaVinculacion = SYSDATETIME()

                OUTPUT
                    INSERTED.TarjetaID AS tarjeta_id,
                    INSERTED.Codigo AS codigo,
                    INSERTED.Estado AS estado,
                    INSERTED.FechaVinculacion
                        AS fecha_vinculacion

                WHERE TarjetaID = :tarjeta_id
                  AND Estado = 'SinVincular'
                  AND EstudianteID IS NULL
            """),

            {
                "estudiante_id": estudiante_id,

                "tarjeta_id": tarjeta["TarjetaID"]
            }

        ).mappings().first()


        if tarjeta_vinculada is None:

            raise HTTPException(

                status_code=409,

                detail="La tarjeta ya no está disponible."

            )


        # ==================================
        # 6.5 PREPARAR LA RESPUESTA
        # ==================================

        respuesta = RespuestaVinculacion(

            mensaje="Tarjeta vinculada correctamente.",

            vinculada=True,

            tarjeta=TarjetaEstudiante(
                **dict(tarjeta_vinculada)
            )

        )


        # Guardar permanentemente los cambios.

        db.commit()


        return respuesta


    except HTTPException:

        db.rollback()

        raise


    except Exception:

        db.rollback()

        raise HTTPException(

            status_code=500,

            detail="No fue posible vincular la tarjeta."

        )


# ==========================================
# 7. DELETE - DESVINCULAR TARJETA RFID
# ==========================================

@router.delete(

    "/tarjeta",

    response_model=RespuestaDesvinculacion

)

def desvincular_tarjeta(

    usuario: UsuarioAutenticado = Depends(
        requerir_estudiante
    ),

    db: Session = Depends(obtener_db)

):

    try:

        # ==================================
        # 7.1 IDENTIFICAR AL ESTUDIANTE
        # ==================================

        estudiante_id = obtener_id_estudiante(

            db,

            usuario.usuario_id,

            bloquear=True

        )


        # ==================================
        # 7.2 CONSULTAR SU TARJETA
        # ==================================

        tarjeta = consultar_tarjeta_activa(

            db,

            estudiante_id

        )


        if tarjeta is None:

            raise HTTPException(

                status_code=404,

                detail="No tienes una tarjeta vinculada."

            )


        # ==================================
        # 7.3 ELIMINAR LA VINCULACIÓN
        # ==================================

        resultado = db.execute(

            text("""
                UPDATE Tarjetas

                SET
                    EstudianteID = NULL,
                    Estado = 'SinVincular',
                    FechaVinculacion = NULL

                OUTPUT INSERTED.TarjetaID

                WHERE TarjetaID = :tarjeta_id
                  AND EstudianteID = :estudiante_id
                  AND Estado = 'Activa'
            """),

            {
                "tarjeta_id": tarjeta["tarjeta_id"],

                "estudiante_id": estudiante_id
            }

        ).scalar_one_or_none()


        if resultado is None:

            raise HTTPException(

                status_code=409,

                detail="No fue posible desvincular la tarjeta."

            )


        # ==================================
        # 7.4 GUARDAR LOS CAMBIOS
        # ==================================

        respuesta = RespuestaDesvinculacion(

            mensaje="Tarjeta desvinculada correctamente.",

            vinculada=False,

            tarjeta=None

        )


        db.commit()


        return respuesta


    except HTTPException:

        db.rollback()

        raise


    except Exception:

        db.rollback()

        raise HTTPException(

            status_code=500,

            detail="Ocurrió un error al desvincular la tarjeta."

        )
# ==========================================
# 1. IMPORTACIONES
# ==========================================

import qrcode
import base64

from qrcode.constants import ERROR_CORRECT_M
from qrcode.image.pil import PilImage

from io import BytesIO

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


# ==========================================
# 2. CONFIGURACIÓN DEL ROUTER
# ==========================================

router = APIRouter(

    prefix="/api/estudiantes",

    tags=["Código QR"]

)


# ==========================================
# 3. GENERAR CÓDIGO QR INDIVIDUAL
# ==========================================

@router.get("/qr")

def generar_codigo_qr(

    usuario: UsuarioAutenticado = Depends(
        requerir_estudiante
    ),

    db: Session = Depends(obtener_db)

):

    # Consultar la matrícula del estudiante.

    matricula = db.execute(

        text("""
            SELECT Matricula
            FROM Estudiantes
            WHERE UsuarioID = :usuario_id
        """),

        {
            "usuario_id": usuario.usuario_id
        }

    ).scalar_one_or_none()


    if matricula is None:

        raise HTTPException(

            status_code=404,

            detail="No se encontró al estudiante."

        )


    # ======================================
    # 4. CREAR IDENTIFICADOR INDIVIDUAL
    # ======================================

    identificador = f"COFFI:{matricula}"


    # ======================================
    # 5. GENERAR IMAGEN QR
    # ======================================

    qr = qrcode.QRCode(

        version=None,

        error_correction=ERROR_CORRECT_M,

        box_size=10,

        border=4

    )


    qr.add_data(identificador)

    qr.make(fit=True)


    imagen = qr.make_image(

        image_factory=PilImage,

        fill_color="black",

        back_color="white"

    )


    # ======================================
    # 6. CONVERTIR IMAGEN A BASE64
    # ======================================

    memoria = BytesIO()

    imagen.get_image().save(memoria, format="PNG")


    imagen_base64 = base64.b64encode(

        memoria.getvalue()

    ).decode("utf-8")


    # ======================================
    # 7. DEVOLVER INFORMACIÓN AL FRONTEND
    # ======================================

    return {

        "nombre": usuario.nombre,

        "matricula": matricula,

        "identificador": identificador,

        "imagen_qr": f"data:image/png;base64,{imagen_base64}"

    }
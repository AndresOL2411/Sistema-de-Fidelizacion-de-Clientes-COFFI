# ==========================================
# 1. IMPORTACIONES
# ==========================================

from pydantic import BaseModel, Field
from datetime import datetime
from typing import Literal


# ==========================================
# 2. INFORMACIÓN DE LA TARJETA RFID
# ==========================================

class TarjetaEstudiante(BaseModel):

    tarjeta_id: int

    codigo: str

    estado: Literal[
        "SinVincular",
        "Activa",
        "Inactiva"
    ]

    fecha_vinculacion: datetime | None = None


# ==========================================
# 3. CONSULTAR TARJETA DEL ESTUDIANTE
# ==========================================

class EstadoTarjeta(BaseModel):

    vinculada: bool

    tarjeta: TarjetaEstudiante | None = None


# ==========================================
# 4. SOLICITUD DE VINCULACIÓN
# ==========================================

class SolicitudVinculacion(BaseModel):

    codigo: str = Field(
        min_length=1,
        max_length=50
    )


# ==========================================
# 5. RESPUESTA DE VINCULACIÓN
# ==========================================

class RespuestaVinculacion(BaseModel):

    mensaje: str

    vinculada: bool

    tarjeta: TarjetaEstudiante


# ==========================================
# 6. RESPUESTA DE DESVINCULACIÓN
# ==========================================

class RespuestaDesvinculacion(BaseModel):

    mensaje: str

    vinculada: bool

    tarjeta: TarjetaEstudiante | None = None
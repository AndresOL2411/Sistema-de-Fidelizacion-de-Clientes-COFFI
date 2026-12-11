# =========================================
# COFFI - ESQUEMAS DE RECOMPENSAS Y CANJES
# Archivo: recompensas.py
# =========================================


# =========================================
# 1. IMPORTACIONES
# =========================================

from pydantic import BaseModel, Field
from decimal import Decimal
from datetime import datetime
from typing import Literal


# =========================================
# 2. INFORMACIÓN DE UNA RECOMPENSA
# =========================================

class RecompensaEstudiante(BaseModel):

    recompensa_id: int

    nombre: str

    descripcion: str | None

    puntos: Decimal

    cafeteria_id: int

    cafeteria: str

    imagen: str | None


# =========================================
# 3. CATÁLOGO Y SALDO DISPONIBLE
# =========================================

class CatalogoRecompensas(BaseModel):

    puntos_disponibles: Decimal

    recompensas: list[RecompensaEstudiante]


# =========================================
# 4. SOLICITUD DE CANJE
# =========================================

class SolicitudCanje(BaseModel):

    recompensa_id: int = Field(gt=0)


# =========================================
# 5. INFORMACIÓN DE UN CANJE
# =========================================

class CanjeEstudiante(BaseModel):

    canje_id: int

    recompensa_id: int

    nombre: str

    cafeteria: str

    puntos: Decimal

    codigo_canje: str

    estado: Literal[
        "Pendiente",
        "Entregado",
        "Cancelado"
    ]

    fecha: datetime


# =========================================
# 6. HISTORIAL DE CANJES
# =========================================

class HistorialCanjes(BaseModel):

    canjes: list[CanjeEstudiante]


# =========================================
# 7. RESPUESTA DE UN CANJE EXITOSO
# =========================================

class RespuestaCanje(BaseModel):

    mensaje: str

    puntos_disponibles: Decimal

    canje: CanjeEstudiante
# =====================================================
# COFFI - ESQUEMAS DE INFORMACIÓN ESTUDIANTIL
# =====================================================

from pydantic import BaseModel
from decimal import Decimal
from datetime import datetime


# =====================================================
# 1. INFORMACIÓN DEL DASHBOARD
# =====================================================

class DashboardEstudiante(BaseModel):

    estudiante_id: int
    nombre: str
    matricula: str
    correo: str
    carrera: str
    institucion: str

    puntos: Decimal
    racha_actual: int
    total_compras: int
    total_canjes: int
    puntos_acumulados: Decimal
    mejor_racha: int


# =====================================================
# 2. INFORMACIÓN DE UNA COMPRA
# =====================================================

class CompraEstudiante(BaseModel):

    compra_id: int
    cafeteria: str
    importe: Decimal
    puntos: Decimal
    metodo_identificacion: str
    fecha: datetime


# =====================================================
# 3. HISTORIAL GENERAL DEL ESTUDIANTE
# =====================================================

class HistorialEstudiante(BaseModel):

    total_compras: int
    total_gastado: Decimal
    puntos_obtenidos: Decimal

    compras: list[CompraEstudiante]
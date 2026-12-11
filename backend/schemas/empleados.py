
# =============================================
# SISTEMA COFFI
# ESQUEMAS DEL MODULO DE EMPLEADOS
# =============================================

from pydantic import BaseModel
from decimal import Decimal

# =============================================
# 1. INFORMACION DEL EMPLEADO
# =============================================

class PerfilEmpleado(BaseModel):

    empleado_id: int

    nombre: str

    correo: str

    puesto: str

    cafeteria_id: int

    cafeteria: str

    ubicacion: str

from pydantic import BaseModel, Field
from decimal import Decimal


# Datos que recibimos al escanear el QR.

class SolicitudQR(BaseModel):

    identificador: str = Field(
        min_length=1,
        max_length=50
    )


# Información del estudiante identificado.

class EstudianteQR(BaseModel):

    estudiante_id: int

    nombre: str

    matricula: str

    carrera: str

    puntos_disponibles: Decimal

    cafeteria_empleado: str

# ==========================================
# REGISTRAR UNA COMPRA
# ==========================================

class SolicitudCompra(BaseModel):

    identificador: str = Field(
        min_length=1,
        max_length=50
    )

    importe: int = Field(
        gt=0,
        strict=True
    )


class RespuestaCompra(BaseModel):

    compra_id: int

    estudiante: str

    matricula: str

    importe: int

    puntos_ganados: Decimal

    puntos_disponibles: Decimal

# =============================================
# HISTORIAL DE VENTAS
# =============================================

from datetime import datetime


class VentaHistorial(BaseModel):

    compra_id: int

    estudiante: str

    matricula: str

    importe: Decimal

    fecha: datetime

    metodo_identificacion: str

# =============================================
# RECOMPENSAS DISPONIBLES
# =============================================

class RecompensaDisponible(BaseModel):

    recompensa_id: int

    nombre: str

    descripcion: str | None = None

    puntos_necesarios: Decimal

    imagen: str | None = None

# =============================================
# SOLICITUD PARA REGISTRAR UN CANJE
# =============================================

class SolicitudCanje(BaseModel):

    identificador: str

    recompensa_id: int

# =============================================
# RESPUESTA DEL REGISTRO DE CANJE
# =============================================

class RespuestaCanje(BaseModel):

    canje_id: int

    codigo_canje: str

    estudiante: str

    matricula: str

    recompensa: str

    puntos_utilizados: Decimal

    puntos_disponibles: Decimal

    estado: str


from datetime import datetime

class RespuestaEntrega(BaseModel):
    canje_id: int
    codigo_canje: str
    estudiante: str
    matricula: str
    recompensa: str
    puntos_utilizados: Decimal
    estado: str
    fecha_entrega: datetime

class CanjePendiente(BaseModel):
    canje_id: int
    codigo_canje: str
    estudiante: str
    matricula: str
    recompensa: str
    puntos_utilizados: Decimal
    estado: str

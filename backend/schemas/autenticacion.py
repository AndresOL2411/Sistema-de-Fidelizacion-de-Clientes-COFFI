# =============================================
# SISTEMA COFFI
# ESQUEMAS DE AUTENTICACIÓN
# =============================================

from pydantic import BaseModel, EmailStr, Field
from typing import Literal


# =============================================
# 1. DATOS PARA INICIAR SESIÓN
# =============================================

# Define la información que deberá enviar
# el usuario desde la pantalla de login.

class InicioSesion(BaseModel):

    correo: EmailStr

    contrasena: str = Field(
        min_length=1,
        max_length=128
    )


# =============================================
# 2. INFORMACIÓN DEL USUARIO AUTENTICADO
# =============================================

# Define los datos que podremos devolver
# después de comprobar las credenciales.

class UsuarioAutenticado(BaseModel):

    usuario_id: int

    nombre: str

    correo: str

    rol: Literal[
        "Estudiante",
        "Empleado",
        "Administrador"
    ]

    correo_verificado: bool


# =============================================
# 3. RESPUESTA DEL INICIO DE SESIÓN
# =============================================

# Contiene el token de acceso y la información
# básica del usuario que inició sesión.

class RespuestaInicioSesion(BaseModel):

    mensaje: str

    access_token: str

    token_type: str = "bearer"

    usuario: UsuarioAutenticado

# =============================================
# 4. DATOS PARA REGISTRAR UN ESTUDIANTE
# =============================================

class RegistroEstudiante(BaseModel):

    nombre: str = Field(
        min_length=3,
        max_length=100
    )

    matricula: str = Field(
        pattern=r"^[0-9]{8}$"
    )

    correo: EmailStr

    carrera: str = Field(
        min_length=3,
        max_length=100
    )

    contrasena: str = Field(
        min_length=8,
        max_length=128
    )

    confirmar_contrasena: str = Field(
        min_length=8,
        max_length=128
    )


# =============================================
# 5. RESPUESTA DEL REGISTRO
# =============================================

class RespuestaRegistro(BaseModel):

    mensaje: str

    usuario_id: int

    estudiante_id: int

    nombre: str

    matricula: str

    correo: str

    carrera: str

    correo_verificado: bool
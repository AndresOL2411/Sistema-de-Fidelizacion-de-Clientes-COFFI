# =============================================
# SISTEMA COFFI
# PROTECCIÓN DE RUTAS Y PERMISOS
# =============================================

from fastapi import Depends, HTTPException

from fastapi.security import (
    HTTPBearer,
    HTTPAuthorizationCredentials
)

from sqlalchemy import text
from sqlalchemy.orm import Session

from backend.database.conexion import obtener_db
from backend.seguridad.tokens import verificar_token
from backend.schemas.autenticacion import UsuarioAutenticado


# =============================================
# 1. CONFIGURAR LA AUTENTICACIÓN BEARER
# =============================================

# Permite recibir el token JWT enviado
# por el usuario en cada solicitud.

seguridad = HTTPBearer(auto_error=False)


# =============================================
# 2. OBTENER AL USUARIO AUTENTICADO
# =============================================

def obtener_usuario_actual(
    credenciales: HTTPAuthorizationCredentials | None = Depends(seguridad),
    db: Session = Depends(obtener_db)
):

    # Comprobar que se haya enviado un token.

    if credenciales is None:

        raise HTTPException(
            status_code=401,
            detail="Debes iniciar sesión.",
            headers={"WWW-Authenticate": "Bearer"}
        )


    # =========================================
    # 3. VALIDAR EL TOKEN
    # =========================================

    token = credenciales.credentials

    contenido = verificar_token(token)

    if contenido is None:

        raise HTTPException(
            status_code=401,
            detail="La sesión no es válida o ha expirado.",
            headers={"WWW-Authenticate": "Bearer"}
        )


    # =========================================
    # 4. OBTENER EL IDENTIFICADOR DEL USUARIO
    # =========================================

    try:

        usuario_id = int(contenido["sub"])

    except (ValueError, TypeError, KeyError):

        raise HTTPException(
            status_code=401,
            detail="Token inválido.",
            headers={"WWW-Authenticate": "Bearer"}
        )


    # =========================================
    # 5. CONSULTAR AL USUARIO EN SQL SERVER
    # =========================================

    consulta = text("""
        SELECT
            UsuarioID,
            Nombre,
            Correo,
            Rol,
            CorreoVerificado,
            Activo

        FROM Usuarios

        WHERE UsuarioID = :usuario_id
    """)

    usuario = db.execute(
        consulta,
        {"usuario_id": usuario_id}
    ).mappings().first()


    # =========================================
    # 6. COMPROBAR QUE LA CUENTA EXISTA
    # =========================================

    if usuario is None:

        raise HTTPException(
            status_code=401,
            detail="El usuario no existe.",
            headers={"WWW-Authenticate": "Bearer"}
        )


    # =========================================
    # 7. COMPROBAR EL ESTADO DE LA CUENTA
    # =========================================

    if not usuario["Activo"]:

        raise HTTPException(
            status_code=403,
            detail="La cuenta está desactivada."
        )

    if not usuario["CorreoVerificado"]:

        raise HTTPException(
            status_code=403,
            detail="El correo no está verificado."
        )


    # =========================================
    # 8. DEVOLVER EL USUARIO AUTENTICADO
    # =========================================

    return UsuarioAutenticado(
        usuario_id=usuario["UsuarioID"],
        nombre=usuario["Nombre"],
        correo=usuario["Correo"],
        rol=usuario["Rol"],
        correo_verificado=bool(
            usuario["CorreoVerificado"]
        )
    )


# =============================================
# 9. PERMITIR ÚNICAMENTE ESTUDIANTES
# =============================================

def requerir_estudiante(
    usuario: UsuarioAutenticado = Depends(
        obtener_usuario_actual
    )
):

    if usuario.rol != "Estudiante":

        raise HTTPException(
            status_code=403,
            detail="Acceso exclusivo para estudiantes."
        )

    return usuario


# =============================================
# 10. PERMITIR ÚNICAMENTE EMPLEADOS
# =============================================

def requerir_empleado(
    usuario: UsuarioAutenticado = Depends(
        obtener_usuario_actual
    )
):

    if usuario.rol != "Empleado":

        raise HTTPException(
            status_code=403,
            detail="Acceso exclusivo para empleados."
        )

    return usuario


# =============================================
# 11. PERMITIR ÚNICAMENTE ADMINISTRADORES
# =============================================

def requerir_administrador(
    usuario: UsuarioAutenticado = Depends(
        obtener_usuario_actual
    )
):

    if usuario.rol != "Administrador":

        raise HTTPException(
            status_code=403,
            detail="Acceso exclusivo para administradores."
        )

    return usuario
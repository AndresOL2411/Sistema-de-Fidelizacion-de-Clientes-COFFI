# =============================================
# SISTEMA COFFI
# GENERACIÓN Y VALIDACIÓN DE TOKENS JWT
# =============================================

import os
import jwt

from pathlib import Path
from datetime import datetime, timedelta, timezone
from dotenv import load_dotenv
from jwt.exceptions import InvalidTokenError


# =============================================
# 1. CARGAR LAS VARIABLES DE CONFIGURACIÓN
# =============================================

ruta_env = Path(__file__).resolve().parent.parent / ".env"

load_dotenv(ruta_env)


# =============================================
# 2. CONFIGURACIÓN DE SEGURIDAD
# =============================================

CLAVE_SECRETA = os.getenv("JWT_SECRET_KEY")

ALGORITMO = os.getenv("JWT_ALGORITHM", "HS256")

DURACION_TOKEN = int(
    os.getenv("JWT_EXPIRATION_MINUTES", "120")
)


# Comprobar que exista una clave válida.

if (
    not CLAVE_SECRETA
    or len(CLAVE_SECRETA) < 64
    or CLAVE_SECRETA == "PEGA_AQUI_TU_CLAVE"
):

    raise RuntimeError(
        "Debes configurar una clave secreta valida en .env"
    )


# =============================================
# 3. GENERAR UN TOKEN DE ACCESO
# =============================================

def crear_token(usuario_id: int, rol: str):

    # Obtener la fecha y hora actual.

    ahora = datetime.now(timezone.utc)

    # Calcular cuándo finalizará la sesión.

    expiracion = ahora + timedelta(
        minutes=DURACION_TOKEN
    )

    # Información que identificará al usuario.

    contenido = {
        "sub": str(usuario_id),
        "rol": rol,
        "iat": ahora,
        "exp": expiracion
    }

    # Generar y firmar el token.

    token = jwt.encode(
        contenido,
        CLAVE_SECRETA,
        algorithm=ALGORITMO
    )

    return token


# =============================================
# 4. VALIDAR UN TOKEN DE ACCESO
# =============================================

def verificar_token(token: str):

    try:

        contenido = jwt.decode(
            token,
            CLAVE_SECRETA,
            algorithms=[ALGORITMO],
            options={
                "require": ["sub", "rol", "iat", "exp"]
            }
        )

        return contenido

    except InvalidTokenError:

        # El token es incorrecto, fue modificado
        # o su tiempo de validez ha terminado.

        return None


# =============================================
# 5. PRUEBA DEL SISTEMA DE TOKENS
# =============================================

if __name__ == "__main__":

    # Generar un token para un usuario ficticio.

    token_prueba = crear_token(
        usuario_id=1,
        rol="Estudiante"
    )

    datos = verificar_token(token_prueba)

    print("================================")
    print(" SISTEMA DE SEGURIDAD COFFI")
    print("================================")

    print(f"Token generado: {bool(token_prueba)}")
    print(f"Token valido: {datos is not None}")

    if datos is not None:

        print(f"Usuario ID: {datos['sub']}")
        print(f"Rol: {datos['rol']}")

    # Comprobar que se rechace un token incorrecto.

    token_invalido = verificar_token("token-falso")

    print(
        f"Token falso rechazado: {token_invalido is None}"
    )

    print("================================")
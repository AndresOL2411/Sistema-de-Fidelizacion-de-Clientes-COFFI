# =============================================
# SISTEMA COFFI
# ARCHIVO PRINCIPAL DEL BACKEND
# =============================================

from backend.routes.autenticacion import router as router_autenticacion
from backend.routes.estudiantes import router as router_estudiantes
from backend.routes.recompensas import router as router_recompensas
from backend.routes.tarjetas import router as router_tarjetas
from backend.routes.qr import router as router_qr
from fastapi import FastAPI, HTTPException
from sqlalchemy import text
from backend.database.conexion import engine
from fastapi.middleware.cors import CORSMiddleware
from backend.routes.empleados import router as router_empleados

# =============================================
# 1. CREAR LA APLICACIÓN FASTAPI
# =============================================

app = FastAPI(
    title="COFFI API",
    description="API del sistema de fidelización COFFI",
    version="1.0.0"
)
# Registrar las rutas de autenticación.
app.include_router(router_autenticacion)
app.include_router(router_estudiantes)
app.include_router(router_recompensas)
app.include_router(router_tarjetas)
app.include_router(router_qr)
app.include_router(router_empleados)
# =============================================
# 1.1. COMUNICACIÓN ENTRE FRONTEND Y BACKEND
# =============================================

# Direcciones permitidas de nuestro frontend.

origenes_permitidos = [
    "http://127.0.0.1:5500",
    "http://localhost:5500"
]

# Permitir solicitudes desde Live Server.

app.add_middleware(
    CORSMiddleware,
    allow_origins=origenes_permitidos,
    allow_credentials=False,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE"],
    allow_headers=["Content-Type", "Authorization"]
)

# =============================================
# 2. RUTA PRINCIPAL
# =============================================

# Permite comprobar que el servidor
# del backend está funcionando.

@app.get("/")
def inicio():

    return {
        "sistema": "COFFI",
        "mensaje": "Bienvenido a la API de COFFI",
        "version": "1.0.0",
        "estado": "Activo"
    }


# =============================================
# 3. COMPROBAR LA BASE DE DATOS
# =============================================

# Permite verificar que la API puede
# comunicarse correctamente con SQL Server.

@app.get("/api/estado")
def estado_sistema():

    try:

        with engine.connect() as conexion:

            conexion.execute(
                text("SELECT 1")
            )

        return {
            "sistema": "COFFI",
            "backend": "Activo",
            "base_datos": "CoffiDB",
            "conexion": "Exitosa"
        }

    except Exception:

        raise HTTPException(
            status_code=503,
            detail="No fue posible conectar con la base de datos."
        )
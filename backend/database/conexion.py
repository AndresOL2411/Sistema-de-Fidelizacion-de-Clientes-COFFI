# =============================================
# SISTEMA COFFI
# CONEXIÓN DE PYTHON CON SQL SERVER
# =============================================

from sqlalchemy import create_engine, text
from sqlalchemy.engine import URL
from sqlalchemy.orm import sessionmaker


# =============================================
# 1. CONFIGURACIÓN DE SQL SERVER
# =============================================

SERVIDOR = "localhost"
BASE_DATOS = "CoffiDB"
CONTROLADOR = "ODBC Driver 18 for SQL Server"


# =============================================
# 2. CADENA DE CONEXIÓN
# =============================================

# Utilizamos la autenticación de Windows.
# No necesitamos escribir un usuario
# ni una contraseña de SQL Server.

cadena_conexion = (
    f"DRIVER={{{CONTROLADOR}}};"
    f"SERVER={SERVIDOR};"
    f"DATABASE={BASE_DATOS};"
    "Trusted_Connection=yes;"
    "Encrypt=yes;"
    "TrustServerCertificate=yes;"
)


# =============================================
# 3. CREAR LA URL DE CONEXIÓN
# =============================================

url_conexion = URL.create(
    "mssql+pyodbc",
    query={"odbc_connect": cadena_conexion}
)


# =============================================
# 4. CREAR EL MOTOR DE BASE DE DATOS
# =============================================

# El motor permite que Python se comunique
# con SQL Server mediante SQLAlchemy.

engine = create_engine(
    url_conexion,
    pool_pre_ping=True
)


# =============================================
# 5. CONFIGURAR LAS SESIONES
# =============================================

# Las sesiones permitirán consultar, agregar,
# actualizar y eliminar registros.

SessionLocal = sessionmaker(
    bind=engine,
    autoflush=False,
    autocommit=False
)


# =============================================
# 6. OBTENER UNA SESIÓN DE BASE DE DATOS
# =============================================

# Esta función será utilizada posteriormente
# por las rutas de nuestra API con FastAPI.

def obtener_db():

    db = SessionLocal()

    try:
        yield db

    finally:
        db.close()


# =============================================
# 7. COMPROBAR LA CONEXIÓN
# =============================================

def probar_conexion():

    try:

        with engine.connect() as conexion:

            resultado = conexion.execute(
                text("SELECT DB_NAME()")
            )

            nombre_bd = resultado.scalar()

            print("================================")
            print(" SISTEMA COFFI")
            print("================================")
            print("Conexion exitosa con SQL Server")
            print(f"Base de datos: {nombre_bd}")

            # Comprobar los usuarios registrados.

            resultado = conexion.execute(
                text("SELECT COUNT(*) FROM Usuarios")
            )

            total_usuarios = resultado.scalar()

            print(f"Usuarios registrados: {total_usuarios}")
            print("================================")

    except Exception as error:

        print("Error al conectar con SQL Server:")
        print(error)
        raise


# =============================================
# 8. EJECUTAR LA PRUEBA
# =============================================

if __name__ == "__main__":

    probar_conexion()
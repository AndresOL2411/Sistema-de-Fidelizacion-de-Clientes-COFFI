# =============================================
# SISTEMA COFFI
# GENERADOR DE HASHES PARA CUENTAS DE PRUEBA
# =============================================

# 1. Importar la librería de contraseñas.

from pwdlib import PasswordHash


# 2. Configurar el algoritmo seguro Argon2id.

password_hash = PasswordHash.recommended()


# 3. Contraseña ficticia para la demo.

contrasena_demo = "Coffi1234"


# 4. Usuarios ficticios de COFFI.

usuarios = [
    "Estudiante COFFI",
    "Mariana Rodríguez",
    "Carlos Pérez",
    "María Torres"
]


# 5. Generar y verificar un hash por usuario.

print("\n=== CONTRASEÑAS COFFI ===\n")

for usuario in usuarios:

    hash_generado = password_hash.hash(contrasena_demo)

    verificado = password_hash.verify(
        contrasena_demo,
        hash_generado
    )

    print(f"Usuario: {usuario}")
    print(f"Hash: {hash_generado}")
    print(f"Verificado: {verificado}")
    print("-" * 60)

# =============================================
# 6. GENERAR EL ARCHIVO SQL DE USUARIOS
# =============================================

from pathlib import Path

# Datos ficticios de las cuentas COFFI.

cuentas = [
    (
        "Estudiante COFFI",
        "26000001@aguascalientes.tecnm.mx",
        "Estudiante"
    ),
    (
        "Mariana Rodríguez",
        "26000002@aguascalientes.tecnm.mx",
        "Estudiante"
    ),
    (
        "Carlos Pérez",
        "carlos@coffi.example",
        "Empleado"
    ),
    (
        "María Torres",
        "maria@coffi.example",
        "Empleado"
    )
]

# Preparar las instrucciones SQL.

lineas_sql = [
    "-- SISTEMA COFFI",
    "-- REGISTRO DE USUARIOS FICTICIOS",
    "USE CoffiDB;",
    "GO",
    "",
    "SET XACT_ABORT ON;",
    "BEGIN TRY",
    "    BEGIN TRANSACTION;",
    ""
]

# Generar un hash independiente para cada cuenta.

for nombre, correo, rol in cuentas:

    hash_seguro = password_hash.hash(contrasena_demo)

    assert password_hash.verify(
        contrasena_demo,
        hash_seguro
    )

    lineas_sql.append(
        "INSERT INTO Usuarios "
        "(Nombre, Correo, ContrasenaHash, Rol, "
        "CorreoVerificado, Activo)"
    )

    lineas_sql.append(
        f"VALUES (N'{nombre}', N'{correo}', "
        f"'{hash_seguro}', '{rol}', 1, 1);"
    )

    lineas_sql.append("")


# Relacionar las cuentas con los estudiantes.

lineas_sql.extend([
    """
    INSERT INTO Estudiantes
        (UsuarioID, Matricula, Carrera)
    SELECT
        UsuarioID,
        '26000001',
        N'Ingeniería en Sistemas Computacionales'
    FROM Usuarios
    WHERE Correo = '26000001@aguascalientes.tecnm.mx';

    INSERT INTO Estudiantes
        (UsuarioID, Matricula, Carrera)
    SELECT
        UsuarioID,
        '26000002',
        N'Ingeniería Industrial'
    FROM Usuarios
    WHERE Correo = '26000002@aguascalientes.tecnm.mx';
    """
])


# Relacionar los empleados con sus cafeterías.

lineas_sql.extend([
    """
    INSERT INTO Empleados
        (UsuarioID, CafeteriaID, Puesto)
    VALUES (
        (SELECT UsuarioID FROM Usuarios
         WHERE Correo = 'carlos@coffi.example'),

        (SELECT CafeteriaID FROM Cafeterias
         WHERE Nombre = N'Cafetería 1'),

        N'Cajero'
    );

    INSERT INTO Empleados
        (UsuarioID, CafeteriaID, Puesto)
    VALUES (
        (SELECT UsuarioID FROM Usuarios
         WHERE Correo = 'maria@coffi.example'),

        (SELECT CafeteriaID FROM Cafeterias
         WHERE Nombre = N'Cafetería 2'),

        N'Cajera'
    );

    COMMIT TRANSACTION;

END TRY
BEGIN CATCH

    IF @@TRANCOUNT > 0
        ROLLBACK TRANSACTION;

    THROW;

END CATCH;
GO

-- Comprobar los registros.

SELECT 'Usuarios' AS Tabla,
       COUNT(*) AS TotalRegistros
FROM Usuarios

UNION ALL

SELECT 'Estudiantes', COUNT(*)
FROM Estudiantes

UNION ALL

SELECT 'Empleados', COUNT(*)
FROM Empleados;
GO
    """
])


# Guardar el archivo en la carpeta database.

ruta_proyecto = Path(__file__).resolve().parent.parent

ruta_sql = (
    ruta_proyecto
    / "database"
    / "06_Datos_Usuarios_Estudiantes_Empleados.sql"
)

ruta_sql.write_text(
    "\n".join(lineas_sql),
    encoding="utf-8-sig"
)

print("\nArchivo SQL generado correctamente:")
print(ruta_sql)
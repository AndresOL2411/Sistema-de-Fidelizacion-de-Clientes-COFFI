-- =============================================
-- SISTEMA COFFI
-- GRUPO 1: USUARIOS Y ESTABLECIMIENTOS
-- =============================================

USE CoffiDB;
GO


-- =============================================
-- 1. TABLA USUARIOS
-- Almacena las cuentas de acceso al sistema.
-- =============================================

CREATE TABLE Usuarios (

    UsuarioID INT IDENTITY(1,1) PRIMARY KEY,

    Nombre NVARCHAR(100) NOT NULL,

    Correo NVARCHAR(150) UNIQUE NOT NULL,

    ContrasenaHash VARCHAR(255) NOT NULL,

    Rol VARCHAR(20) NOT NULL,

    CorreoVerificado BIT NOT NULL DEFAULT 0,

    Activo BIT NOT NULL DEFAULT 1,

    FechaRegistro DATETIME2 NOT NULL
        DEFAULT SYSDATETIME(),

    CONSTRAINT CK_Usuarios_Rol
        CHECK (Rol IN (
            'Estudiante',
            'Empleado',
            'Administrador'
        ))
);
GO


-- =============================================
-- 2. TABLA ESTUDIANTES
-- Almacena la información académica del usuario.
-- =============================================

CREATE TABLE Estudiantes (

    EstudianteID INT IDENTITY(1,1) PRIMARY KEY,

    UsuarioID INT UNIQUE NOT NULL,

    Matricula VARCHAR(8) UNIQUE NOT NULL,

    Carrera NVARCHAR(100) NOT NULL,

    Institucion NVARCHAR(150) NOT NULL
        DEFAULT N'Instituto Tecnológico de Aguascalientes',

    Fotografia NVARCHAR(500) NULL,

    CONSTRAINT FK_Estudiantes_Usuarios
        FOREIGN KEY (UsuarioID)
        REFERENCES Usuarios(UsuarioID),

    CONSTRAINT CK_Estudiantes_Matricula
        CHECK (
            LEN(Matricula) = 8
            AND Matricula NOT LIKE '%[^0-9]%'
        )
);
GO


-- =============================================
-- 3. TABLA CAFETERIAS
-- Almacena los establecimientos afiliados.
-- =============================================

CREATE TABLE Cafeterias (

    CafeteriaID INT IDENTITY(1,1) PRIMARY KEY,

    Nombre NVARCHAR(100) NOT NULL,

    Ubicacion NVARCHAR(200) NOT NULL,

    Telefono VARCHAR(15) NULL,

    Descripcion NVARCHAR(500) NULL,

    HoraApertura TIME NULL,

    HoraCierre TIME NULL,

    Abierta BIT NOT NULL DEFAULT 0,

    Activa BIT NOT NULL DEFAULT 1,

    FechaRegistro DATETIME2 NOT NULL
        DEFAULT SYSDATETIME()
);
GO


-- =============================================
-- 4. TABLA EMPLEADOS
-- Relaciona a los empleados con su cafetería.
-- =============================================

CREATE TABLE Empleados (

    EmpleadoID INT IDENTITY(1,1) PRIMARY KEY,

    UsuarioID INT UNIQUE NOT NULL,

    CafeteriaID INT NOT NULL,

    Puesto NVARCHAR(50) NOT NULL,

    CONSTRAINT FK_Empleados_Usuarios
        FOREIGN KEY (UsuarioID)
        REFERENCES Usuarios(UsuarioID),

    CONSTRAINT FK_Empleados_Cafeterias
        FOREIGN KEY (CafeteriaID)
        REFERENCES Cafeterias(CafeteriaID)
);
GO


-- =============================================
-- 5. VERIFICAR LAS TABLAS CREADAS
-- =============================================

SELECT name AS NombreTabla
FROM sys.tables
ORDER BY name;
GO
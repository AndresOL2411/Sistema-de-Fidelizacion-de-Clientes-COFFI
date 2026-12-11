-- =============================================
-- SISTEMA COFFI
-- GRUPO 2: OPERACIONES COMERCIALES
-- =============================================

USE CoffiDB;
GO


-- =============================================
-- 5. TABLA TARJETAS
-- Almacena las tarjetas RFID del sistema.
-- Una tarjeta puede existir sin estar vinculada
-- a un estudiante.
-- =============================================

CREATE TABLE Tarjetas (

    TarjetaID INT IDENTITY(1,1) PRIMARY KEY,

    Codigo VARCHAR(50) UNIQUE NOT NULL,

    EstudianteID INT NULL,

    Estado VARCHAR(20) NOT NULL
        DEFAULT 'SinVincular',

    FechaRegistro DATETIME2 NOT NULL
        DEFAULT SYSDATETIME(),

    FechaVinculacion DATETIME2 NULL,

    CONSTRAINT FK_Tarjetas_Estudiantes
        FOREIGN KEY (EstudianteID)
        REFERENCES Estudiantes(EstudianteID),

    CONSTRAINT CK_Tarjetas_Estado
        CHECK (Estado IN (
            'SinVincular',
            'Activa',
            'Inactiva'
        )),

    CONSTRAINT CK_Tarjetas_Vinculacion
        CHECK (
            (Estado = 'SinVincular'
                AND EstudianteID IS NULL)
            OR
            (Estado = 'Activa'
                AND EstudianteID IS NOT NULL)
            OR
            Estado = 'Inactiva'
        )
);
GO


-- Impedir que un estudiante tenga más de
-- una tarjeta activa al mismo tiempo.

CREATE UNIQUE INDEX UX_Tarjetas_EstudianteActivo
ON Tarjetas (EstudianteID)
WHERE Estado = 'Activa'
AND EstudianteID IS NOT NULL;
GO


-- =============================================
-- 6. TABLA PRODUCTOS
-- Almacena los productos disponibles en
-- cada una de las cafeterías afiliadas.
-- =============================================

CREATE TABLE Productos (

    ProductoID INT IDENTITY(1,1) PRIMARY KEY,

    CafeteriaID INT NOT NULL,

    Nombre NVARCHAR(100) NOT NULL,

    Descripcion NVARCHAR(300) NULL,

    Categoria NVARCHAR(50) NOT NULL,

    Precio DECIMAL(10,2) NOT NULL,

    Imagen NVARCHAR(500) NULL,

    Disponible BIT NOT NULL DEFAULT 1,

    CONSTRAINT FK_Productos_Cafeterias
        FOREIGN KEY (CafeteriaID)
        REFERENCES Cafeterias(CafeteriaID),

    CONSTRAINT CK_Productos_Precio
        CHECK (Precio > 0)
);
GO


-- =============================================
-- 7. TABLA COMPRAS
-- Registra las compras realizadas por los
-- estudiantes en las cafeterías.
-- =============================================

CREATE TABLE Compras (

    CompraID INT IDENTITY(1,1) PRIMARY KEY,

    EstudianteID INT NOT NULL,

    TarjetaID INT NULL,

    EmpleadoID INT NOT NULL,

    CafeteriaID INT NOT NULL,

    Importe DECIMAL(10,2) NOT NULL,

    MetodoIdentificacion VARCHAR(10) NOT NULL,

    Fecha DATETIME2 NOT NULL
        DEFAULT SYSDATETIME(),

    CONSTRAINT FK_Compras_Estudiantes
        FOREIGN KEY (EstudianteID)
        REFERENCES Estudiantes(EstudianteID),

    CONSTRAINT FK_Compras_Tarjetas
        FOREIGN KEY (TarjetaID)
        REFERENCES Tarjetas(TarjetaID),

    CONSTRAINT FK_Compras_Empleados
        FOREIGN KEY (EmpleadoID)
        REFERENCES Empleados(EmpleadoID),

    CONSTRAINT FK_Compras_Cafeterias
        FOREIGN KEY (CafeteriaID)
        REFERENCES Cafeterias(CafeteriaID),

    CONSTRAINT CK_Compras_Importe
        CHECK (Importe > 0),

    CONSTRAINT CK_Compras_Metodo
        CHECK (MetodoIdentificacion IN (
            'RFID',
            'QR'
        )),

    CONSTRAINT CK_Compras_Identificacion
        CHECK (
            (MetodoIdentificacion = 'RFID'
                AND TarjetaID IS NOT NULL)
            OR
            (MetodoIdentificacion = 'QR'
                AND TarjetaID IS NULL)
        )
);
GO


-- =============================================
-- 8. VERIFICAR LAS TABLAS CREADAS
-- =============================================

SELECT name AS NombreTabla
FROM sys.tables
ORDER BY name;
GO
-- =============================================
-- SISTEMA COFFI
-- GRUPO 3: SISTEMA DE FIDELIZACION
-- =============================================

USE CoffiDB;
GO


-- =============================================
-- 8. TABLA RECOMPENSAS
-- Almacena las recompensas que ofrecen
-- las cafeterias a los estudiantes.
-- =============================================

CREATE TABLE Recompensas (

    RecompensaID INT IDENTITY(1,1) PRIMARY KEY,

    CafeteriaID INT NOT NULL,

    Nombre NVARCHAR(100) NOT NULL,

    Descripcion NVARCHAR(300) NULL,

    PuntosNecesarios DECIMAL(12,3) NOT NULL,

    Imagen NVARCHAR(500) NULL,

    Disponible BIT NOT NULL DEFAULT 1,

    FechaRegistro DATETIME2 NOT NULL
        DEFAULT SYSDATETIME(),

    CONSTRAINT FK_Recompensas_Cafeterias
        FOREIGN KEY (CafeteriaID)
        REFERENCES Cafeterias(CafeteriaID),

    CONSTRAINT CK_Recompensas_Puntos
        CHECK (PuntosNecesarios > 0)
);
GO


-- =============================================
-- 9. TABLA CANJES
-- Registra las recompensas obtenidas por
-- los estudiantes utilizando sus puntos.
-- =============================================

CREATE TABLE Canjes (

    CanjeID INT IDENTITY(1,1) PRIMARY KEY,

    EstudianteID INT NOT NULL,

    RecompensaID INT NOT NULL,

    EmpleadoID INT NULL,

    CodigoCanje VARCHAR(36) UNIQUE NOT NULL
        DEFAULT CONVERT(VARCHAR(36), NEWID()),

    PuntosUtilizados DECIMAL(12,3) NOT NULL,

    Estado VARCHAR(20) NOT NULL
        DEFAULT 'Pendiente',

    FechaCanje DATETIME2 NOT NULL
        DEFAULT SYSDATETIME(),

    FechaEntrega DATETIME2 NULL,

    CONSTRAINT FK_Canjes_Estudiantes
        FOREIGN KEY (EstudianteID)
        REFERENCES Estudiantes(EstudianteID),

    CONSTRAINT FK_Canjes_Recompensas
        FOREIGN KEY (RecompensaID)
        REFERENCES Recompensas(RecompensaID),

    CONSTRAINT FK_Canjes_Empleados
        FOREIGN KEY (EmpleadoID)
        REFERENCES Empleados(EmpleadoID),

    CONSTRAINT CK_Canjes_Puntos
        CHECK (PuntosUtilizados > 0),

    CONSTRAINT CK_Canjes_Estado
        CHECK (Estado IN (
            'Pendiente',
            'Entregado',
            'Cancelado'
        )),

    CONSTRAINT CK_Canjes_Entrega
        CHECK (
            (Estado = 'Entregado'
                AND FechaEntrega IS NOT NULL
                AND EmpleadoID IS NOT NULL)
            OR
            (Estado IN ('Pendiente', 'Cancelado')
                AND FechaEntrega IS NULL
                AND EmpleadoID IS NULL)
        )
);
GO


-- =============================================
-- 10. TABLA MOVIMIENTOS
-- Registra todas las entradas y salidas
-- de puntos de los estudiantes.
-- =============================================

CREATE TABLE Movimientos (

    MovimientoID INT IDENTITY(1,1) PRIMARY KEY,

    EstudianteID INT NOT NULL,

    CompraID INT NULL,

    CanjeID INT NULL,

    Tipo VARCHAR(20) NOT NULL,

    Puntos DECIMAL(12,3) NOT NULL,

    Descripcion NVARCHAR(300) NULL,

    Fecha DATETIME2 NOT NULL
        DEFAULT SYSDATETIME(),

    CONSTRAINT FK_Movimientos_Estudiantes
        FOREIGN KEY (EstudianteID)
        REFERENCES Estudiantes(EstudianteID),

    CONSTRAINT FK_Movimientos_Compras
        FOREIGN KEY (CompraID)
        REFERENCES Compras(CompraID),

    CONSTRAINT FK_Movimientos_Canjes
        FOREIGN KEY (CanjeID)
        REFERENCES Canjes(CanjeID),

    CONSTRAINT CK_Movimientos_Tipo
        CHECK (Tipo IN (
            'Ganado',
            'Utilizado',
            'Ajuste',
            'Devolucion'
        )),

    CONSTRAINT CK_Movimientos_Puntos
        CHECK (
            (Tipo IN ('Ganado', 'Devolucion')
                AND Puntos > 0)
            OR
            (Tipo = 'Utilizado'
                AND Puntos < 0)
            OR
            (Tipo = 'Ajuste'
                AND Puntos <> 0)
        ),

    CONSTRAINT CK_Movimientos_Origen
        CHECK (
            (Tipo = 'Ganado'
                AND CompraID IS NOT NULL
                AND CanjeID IS NULL)
            OR
            (Tipo IN ('Utilizado', 'Devolucion')
                AND CanjeID IS NOT NULL
                AND CompraID IS NULL)
            OR
            (Tipo = 'Ajuste'
                AND CompraID IS NULL
                AND CanjeID IS NULL)
        )
);
GO


-- =============================================
-- 11. PREVENIR LA DUPLICACION DE PUNTOS
-- Una compra solo puede generar puntos una vez.
-- =============================================

CREATE UNIQUE INDEX UX_Movimientos_Compra
ON Movimientos (CompraID)
WHERE CompraID IS NOT NULL;
GO


-- Un canje solo puede descontar puntos una vez.

CREATE UNIQUE INDEX UX_Movimientos_CanjeUtilizado
ON Movimientos (CanjeID)
WHERE Tipo = 'Utilizado'
AND CanjeID IS NOT NULL;
GO


-- Un canje cancelado solo puede devolver
-- sus puntos una vez.

CREATE UNIQUE INDEX UX_Movimientos_CanjeDevolucion
ON Movimientos (CanjeID)
WHERE Tipo = 'Devolucion'
AND CanjeID IS NOT NULL;
GO


-- =============================================
-- 12. VERIFICAR TODAS LAS TABLAS CREADAS
-- =============================================

SELECT name AS NombreTabla
FROM sys.tables
ORDER BY name;
GO
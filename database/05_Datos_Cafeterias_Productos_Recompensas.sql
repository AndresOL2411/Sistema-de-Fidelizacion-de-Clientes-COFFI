-- =============================================
-- SISTEMA COFFI
-- INSERCION DE DATOS FICTICIOS
-- GRUPO 1: CAFETERIAS, PRODUCTOS Y RECOMPENSAS
-- =============================================

USE CoffiDB;
GO

SET XACT_ABORT ON;

BEGIN TRY

    BEGIN TRANSACTION;

    -- Evitar insertar dos veces los datos de prueba.

    IF EXISTS (SELECT 1 FROM Cafeterias)
        THROW 50001, 'Ya existen cafeterias registradas.', 1;


    -- =============================================
    -- 1. REGISTRAR LAS CAFETERIAS
    -- =============================================

    INSERT INTO Cafeterias (
        Nombre,
        Ubicacion,
        Descripcion,
        HoraApertura,
        HoraCierre,
        Abierta,
        Activa
    )
    VALUES (
        N'Cafetería 1',
        N'Instituto Tecnológico de Aguascalientes',
        N'Cafetería afiliada al sistema COFFI.',
        '07:00',
        '17:00',
        1,
        1
    );

    -- Obtener el identificador de la primera cafetería.

    DECLARE @Cafeteria1 INT = SCOPE_IDENTITY();


    INSERT INTO Cafeterias (
        Nombre,
        Ubicacion,
        Descripcion,
        HoraApertura,
        HoraCierre,
        Abierta,
        Activa
    )
    VALUES (
        N'Cafetería 2',
        N'Instituto Tecnológico de Aguascalientes',
        N'Cafetería afiliada al sistema COFFI.',
        '07:00',
        '15:00',
        0,
        1
    );

    -- Obtener el identificador de la segunda cafetería.

    DECLARE @Cafeteria2 INT = SCOPE_IDENTITY();


    -- =============================================
    -- 2. PRODUCTOS DE LA CAFETERIA 1
    -- =============================================

    INSERT INTO Productos (
        CafeteriaID,
        Nombre,
        Descripcion,
        Categoria,
        Precio,
        Disponible
    )
    VALUES
    (
        @Cafeteria1,
        N'Café americano',
        N'Café caliente recién preparado.',
        N'Bebidas calientes',
        30.00,
        1
    ),
    (
        @Cafeteria1,
        N'Chocolate caliente',
        N'Bebida caliente de chocolate.',
        N'Bebidas calientes',
        45.00,
        1
    ),
    (
        @Cafeteria1,
        N'Sándwich',
        N'Sándwich preparado al momento.',
        N'Alimentos',
        50.00,
        1
    ),
    (
        @Cafeteria1,
        N'Galleta',
        N'Galleta dulce.',
        N'Postres',
        20.00,
        1
    );


    -- =============================================
    -- 3. PRODUCTOS DE LA CAFETERIA 2
    -- =============================================

    INSERT INTO Productos (
        CafeteriaID,
        Nombre,
        Descripcion,
        Categoria,
        Precio,
        Disponible
    )
    VALUES
    (
        @Cafeteria2,
        N'Frappé',
        N'Bebida fría preparada con hielo.',
        N'Bebidas frías',
        65.00,
        1
    ),
    (
        @Cafeteria2,
        N'Croissant',
        N'Pan de hojaldre.',
        N'Alimentos',
        35.00,
        1
    ),
    (
        @Cafeteria2,
        N'Capuchino',
        N'Café con leche y espuma.',
        N'Bebidas calientes',
        45.00,
        1
    ),
    (
        @Cafeteria2,
        N'Torta',
        N'Torta preparada al momento.',
        N'Alimentos',
        55.00,
        1
    );


    -- =============================================
    -- 4. RECOMPENSAS DE COFFI
    -- =============================================

    INSERT INTO Recompensas (
        CafeteriaID,
        Nombre,
        Descripcion,
        PuntosNecesarios,
        Disponible
    )
    VALUES
    (
        @Cafeteria1,
        N'Café americano',
        N'Canjea tus puntos por un café americano.',
        30.000,
        1
    ),
    (
        @Cafeteria2,
        N'Croissant',
        N'Disfruta un delicioso croissant.',
        40.000,
        1
    ),
    (
        @Cafeteria1,
        N'Chocolate caliente',
        N'Canjea tus puntos por un chocolate caliente.',
        50.000,
        1
    ),
    (
        @Cafeteria2,
        N'Frappé',
        N'Disfruta una refrescante bebida fría.',
        70.000,
        1
    );


    -- =============================================
    -- 5. CONFIRMAR LOS CAMBIOS
    -- =============================================

    COMMIT TRANSACTION;

    PRINT 'Datos comerciales registrados correctamente.';

END TRY

BEGIN CATCH

    -- Si ocurre un error, deshacer los cambios.

    IF @@TRANCOUNT > 0
        ROLLBACK TRANSACTION;

    THROW;

END CATCH;
GO


-- =============================================
-- 6. COMPROBAR LOS REGISTROS INSERTADOS
-- =============================================

SELECT
    'Cafeterias' AS Tabla,
    COUNT(*) AS TotalRegistros
FROM Cafeterias

UNION ALL

SELECT
    'Productos',
    COUNT(*)
FROM Productos

UNION ALL

SELECT
    'Recompensas',
    COUNT(*)
FROM Recompensas;
GO
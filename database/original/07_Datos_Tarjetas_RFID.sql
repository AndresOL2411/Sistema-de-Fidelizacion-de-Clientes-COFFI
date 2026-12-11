-- =============================================
-- SISTEMA COFFI
-- REGISTRO DE TARJETAS RFID FICTICIAS
-- =============================================

USE CoffiDB;
GO

SET XACT_ABORT ON;

BEGIN TRY

    BEGIN TRANSACTION;


    -- =============================================
    -- 1. EVITAR REGISTROS DUPLICADOS
    -- =============================================

    IF EXISTS (
        SELECT 1
        FROM Tarjetas
        WHERE Codigo IN (
            'COFFI-ITA-0001',
            'COFFI-ITA-0002',
            'COFFI-ITA-0003',
            'COFFI-ITA-0004',
            'COFFI-ITA-0005'
        )
    )
        THROW 50002, 'Las tarjetas de prueba ya existen.', 1;


    -- =============================================
    -- 2. OBTENER EL IDENTIFICADOR DE MARIANA
    -- =============================================

    DECLARE @EstudianteMariana INT;

    SELECT @EstudianteMariana = EstudianteID
    FROM Estudiantes
    WHERE Matricula = '26000002';

    IF @EstudianteMariana IS NULL
        THROW 50003, 'No se encontro al estudiante.', 1;


    -- =============================================
    -- 3. REGISTRAR TARJETAS SIN VINCULAR
    -- =============================================

    INSERT INTO Tarjetas (
        Codigo,
        Estado
    )
    VALUES
        ('COFFI-ITA-0001', 'SinVincular'),
        ('COFFI-ITA-0003', 'SinVincular'),
        ('COFFI-ITA-0004', 'SinVincular');


    -- =============================================
    -- 4. REGISTRAR UNA TARJETA ACTIVA
    -- =============================================

    INSERT INTO Tarjetas (
        Codigo,
        EstudianteID,
        Estado,
        FechaVinculacion
    )
    VALUES (
        'COFFI-ITA-0002',
        @EstudianteMariana,
        'Activa',
        SYSDATETIME()
    );


    -- =============================================
    -- 5. REGISTRAR UNA TARJETA INACTIVA
    -- =============================================

    INSERT INTO Tarjetas (
        Codigo,
        Estado
    )
    VALUES (
        'COFFI-ITA-0005',
        'Inactiva'
    );


    -- =============================================
    -- 6. CONFIRMAR LOS CAMBIOS
    -- =============================================

    COMMIT TRANSACTION;

    PRINT 'Tarjetas RFID registradas correctamente.';

END TRY

BEGIN CATCH

    IF @@TRANCOUNT > 0
        ROLLBACK TRANSACTION;

    THROW;

END CATCH;
GO


-- =============================================
-- 7. CONSULTAR LAS TARJETAS REGISTRADAS
-- =============================================

SELECT
    T.Codigo,
    T.Estado,
    ISNULL(U.Nombre, N'Sin propietario') AS Propietario

FROM Tarjetas T

LEFT JOIN Estudiantes E
    ON T.EstudianteID = E.EstudianteID

LEFT JOIN Usuarios U
    ON E.UsuarioID = U.UsuarioID

ORDER BY T.Codigo;
GO
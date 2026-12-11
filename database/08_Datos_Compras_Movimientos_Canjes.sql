-- =============================================
-- SISTEMA COFFI
-- REGISTRO DE COMPRAS, PUNTOS Y CANJES
-- DATOS FICTICIOS PARA LA DEMO
-- =============================================

USE CoffiDB;
GO

SET XACT_ABORT ON;

BEGIN TRY

    BEGIN TRANSACTION;


    -- =============================================
    -- 1. OBTENER LOS IDENTIFICADORES NECESARIOS
    -- =============================================

    DECLARE @Estudiante INT;
    DECLARE @Tarjeta INT;
    DECLARE @Cafeteria1 INT;
    DECLARE @Cafeteria2 INT;
    DECLARE @Empleado1 INT;
    DECLARE @Empleado2 INT;
    DECLARE @Recompensa INT;


    -- Identificar a Mariana.

    SELECT @Estudiante = EstudianteID
    FROM Estudiantes
    WHERE Matricula = '26000002';


    -- Identificar su tarjeta activa.

    SELECT @Tarjeta = TarjetaID
    FROM Tarjetas
    WHERE Codigo = 'COFFI-ITA-0002'
      AND EstudianteID = @Estudiante
      AND Estado = 'Activa';


    -- Identificar las cafeterías.

    SELECT @Cafeteria1 = CafeteriaID
    FROM Cafeterias
    WHERE Nombre = N'Cafetería 1';

    SELECT @Cafeteria2 = CafeteriaID
    FROM Cafeterias
    WHERE Nombre = N'Cafetería 2';


    -- Identificar los empleados.

    SELECT @Empleado1 = E.EmpleadoID
    FROM Empleados E
    INNER JOIN Usuarios U
        ON E.UsuarioID = U.UsuarioID
    WHERE U.Correo = 'carlos@coffi.example'
      AND E.CafeteriaID = @Cafeteria1;

    SELECT @Empleado2 = E.EmpleadoID
    FROM Empleados E
    INNER JOIN Usuarios U
        ON E.UsuarioID = U.UsuarioID
    WHERE U.Correo = 'maria@coffi.example'
      AND E.CafeteriaID = @Cafeteria2;


    -- Identificar la recompensa de café americano.

    SELECT @Recompensa = RecompensaID
    FROM Recompensas
    WHERE Nombre = N'Café americano'
      AND CafeteriaID = @Cafeteria1
      AND PuntosNecesarios = 30
      AND Disponible = 1;


    -- =============================================
    -- 2. VALIDAR LOS DATOS
    -- =============================================

    IF @Estudiante IS NULL
        OR @Tarjeta IS NULL
        OR @Cafeteria1 IS NULL
        OR @Cafeteria2 IS NULL
        OR @Empleado1 IS NULL
        OR @Empleado2 IS NULL
        OR @Recompensa IS NULL

        THROW 50004,
        'Faltan datos necesarios para las pruebas.', 1;


    -- Evitar ejecutar dos veces estos datos.

    IF EXISTS (SELECT 1 FROM Compras)
        OR EXISTS (SELECT 1 FROM Canjes)
        OR EXISTS (SELECT 1 FROM Movimientos)

        THROW 50005,
        'Ya existen operaciones registradas.', 1;


    -- =============================================
    -- 3. PREPARAR LAS FECHAS DE LAS COMPRAS
    -- =============================================

    DECLARE @Ahora DATETIME2 = SYSDATETIME();


    -- Guardar los identificadores de las nuevas compras.

    DECLARE @ComprasInsertadas TABLE (
        CompraID INT,
        Importe DECIMAL(10,2),
        Fecha DATETIME2
    );


    -- =============================================
    -- 4. REGISTRAR LAS OCHO COMPRAS
    -- =============================================

    INSERT INTO Compras (
        EstudianteID,
        TarjetaID,
        EmpleadoID,
        CafeteriaID,
        Importe,
        MetodoIdentificacion,
        Fecha
    )

    OUTPUT
        INSERTED.CompraID,
        INSERTED.Importe,
        INSERTED.Fecha
    INTO @ComprasInsertadas

    VALUES

    -- Hace cuatro días.

    (
        @Estudiante, @Tarjeta,
        @Empleado1, @Cafeteria1,
        85.50, 'RFID',
        DATEADD(DAY, -4, @Ahora)
    ),

    (
        @Estudiante, NULL,
        @Empleado2, @Cafeteria2,
        120.00, 'QR',
        DATEADD(DAY, -4, @Ahora)
    ),

    -- Hace tres días.

    (
        @Estudiante, @Tarjeta,
        @Empleado2, @Cafeteria2,
        65.00, 'RFID',
        DATEADD(DAY, -3, @Ahora)
    ),

    -- Hace dos días.

    (
        @Estudiante, NULL,
        @Empleado1, @Cafeteria1,
        95.00, 'QR',
        DATEADD(DAY, -2, @Ahora)
    ),

    (
        @Estudiante, @Tarjeta,
        @Empleado1, @Cafeteria1,
        110.00, 'RFID',
        DATEADD(DAY, -2, @Ahora)
    ),

    -- Ayer.

    (
        @Estudiante, @Tarjeta,
        @Empleado2, @Cafeteria2,
        75.00, 'RFID',
        DATEADD(DAY, -1, @Ahora)
    ),

    -- Hoy.

    (
        @Estudiante, NULL,
        @Empleado1, @Cafeteria1,
        100.00, 'QR',
        @Ahora
    ),

    (
        @Estudiante, @Tarjeta,
        @Empleado1, @Cafeteria1,
        105.00, 'RFID',
        @Ahora
    );


    -- =============================================
    -- 5. GENERAR LOS PUNTOS DE LAS COMPRAS
    -- Regla: $10 MXN = 1 punto.
    -- =============================================

    INSERT INTO Movimientos (
        EstudianteID,
        CompraID,
        Tipo,
        Puntos,
        Descripcion,
        Fecha
    )

    SELECT
        @Estudiante,
        CompraID,
        'Ganado',
        CAST(Importe / 10.0 AS DECIMAL(12,3)),
        N'Puntos acumulados por compra.',
        Fecha

    FROM @ComprasInsertadas;


    -- =============================================
    -- 6. COMPROBAR EL SALDO DISPONIBLE
    -- =============================================

    DECLARE @Saldo DECIMAL(12,3);

    SELECT @Saldo = ISNULL(SUM(Puntos), 0)
    FROM Movimientos
    WHERE EstudianteID = @Estudiante;

    IF @Saldo < 30
        THROW 50006,
        'El estudiante no tiene puntos suficientes.', 1;


    -- =============================================
    -- 7. REGISTRAR UN CANJE ENTREGADO
    -- =============================================

    INSERT INTO Canjes (
        EstudianteID,
        RecompensaID,
        EmpleadoID,
        PuntosUtilizados,
        Estado,
        FechaCanje,
        FechaEntrega
    )
    VALUES (
        @Estudiante,
        @Recompensa,
        @Empleado1,
        30.000,
        'Entregado',
        @Ahora,
        @Ahora
    );


    -- Obtener el identificador del canje.

    DECLARE @Canje INT = SCOPE_IDENTITY();


    -- =============================================
    -- 8. DESCONTAR LOS PUNTOS UTILIZADOS
    -- =============================================

    INSERT INTO Movimientos (
        EstudianteID,
        CanjeID,
        Tipo,
        Puntos,
        Descripcion,
        Fecha
    )
    VALUES (
        @Estudiante,
        @Canje,
        'Utilizado',
        -30.000,
        N'Canje de café americano.',
        @Ahora
    );


    -- =============================================
    -- 9. CONFIRMAR TODAS LAS OPERACIONES
    -- =============================================

    COMMIT TRANSACTION;

    PRINT 'Operaciones de prueba registradas correctamente.';

END TRY

BEGIN CATCH

    IF @@TRANCOUNT > 0
        ROLLBACK TRANSACTION;

    THROW;

END CATCH;
GO


-- =============================================
-- 10. COMPROBAR LOS REGISTROS
-- =============================================

SELECT 'Compras' AS Tabla,
       COUNT(*) AS TotalRegistros
FROM Compras

UNION ALL

SELECT 'Canjes', COUNT(*)
FROM Canjes

UNION ALL

SELECT 'Movimientos', COUNT(*)
FROM Movimientos;
GO


-- =============================================
-- 11. CONSULTAR EL SALDO DE CADA ESTUDIANTE
-- =============================================

SELECT
    U.Nombre,
    E.Matricula,
    ISNULL(SUM(M.Puntos), 0) AS PuntosDisponibles

FROM Estudiantes E

INNER JOIN Usuarios U
    ON E.UsuarioID = U.UsuarioID

LEFT JOIN Movimientos M
    ON E.EstudianteID = M.EstudianteID

GROUP BY
    U.Nombre,
    E.Matricula

ORDER BY E.Matricula;
GO
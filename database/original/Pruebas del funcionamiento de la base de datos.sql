--Pruebas del funcionamiento de la base de datos
--Prueba 1 Consultar todos los estudiantes
USE CoffiDB;
GO

SELECT
    E.EstudianteID,
    U.Nombre,
    U.Correo,
    E.Matricula,
    E.Carrera,
    E.Semestre
FROM Estudiantes E
INNER JOIN Usuarios U
    ON E.UsuarioID = U.UsuarioID;

--Prueba 2 Consultar las compras con los nombres de los estudiantes
USE CoffiDB;
GO

SELECT
    U.Nombre AS Estudiante,
    T.Codigo AS Tarjeta,
    C.Importe,
    C.CafeteriaID
FROM Compras C
INNER JOIN Tarjetas T
    ON C.TarjetaID = T.TarjetaID
INNER JOIN Estudiantes E
    ON T.EstudianteID = E.EstudianteID
INNER JOIN Usuarios U
    ON E.UsuarioID = U.UsuarioID;

--Prueba 3 Consultar los puntos de cada estudiante 
USE CoffiDB;
GO

SELECT
    U.Nombre AS Estudiante,
    SUM(
        CASE
            WHEN M.Tipo = 'Ganado' THEN M.Puntos
            WHEN M.Tipo = 'Utilizado' THEN -M.Puntos
            ELSE 0
        END
    ) AS PuntosDisponibles
FROM Movimientos M
INNER JOIN Estudiantes E
    ON M.EstudianteID = E.EstudianteID
INNER JOIN Usuarios U
    ON E.UsuarioID = U.UsuarioID
GROUP BY U.Nombre;

--Prueba 4 Consultar las recompensas disponibles 
USE CoffiDB;
GO

SELECT
    RecompensaID,
    Nombre,
    Descripcion,
    PuntosNecesarios
FROM Recompensas
ORDER BY PuntosNecesarios ASC;

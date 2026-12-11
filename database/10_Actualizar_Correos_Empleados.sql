USE CoffiDB;
GO

-- Actualizar el correo del empleado de la Cafetería 1.
UPDATE Usuarios
SET Correo = 'carlos@coffi.example.com'
WHERE Correo = 'carlos@coffi.example'
AND Rol = 'Empleado';

-- Actualizar el correo de la empleada de la Cafetería 2.
UPDATE Usuarios
SET Correo = 'maria@coffi.example.com'
WHERE Correo = 'maria@coffi.example'
AND Rol = 'Empleado';

-- Consultar los empleados registrados y sus cafeterías.
SELECT
    U.UsuarioID,
    U.Nombre,
    U.Correo,
    U.Rol,
    U.Activo,
    E.EmpleadoID,
    E.Puesto,
    C.Nombre AS Cafeteria
FROM Usuarios U
INNER JOIN Empleados E
    ON U.UsuarioID = E.UsuarioID
INNER JOIN Cafeterias C
    ON E.CafeteriaID = C.CafeteriaID;
-- SISTEMA COFFI
-- Verificación general de los registros

USE CoffiDB;
GO

SELECT 'Usuarios' AS Tabla, COUNT(*) AS Total FROM Usuarios
UNION ALL
SELECT 'Estudiantes', COUNT(*) FROM Estudiantes
UNION ALL
SELECT 'Cafeterias', COUNT(*) FROM Cafeterias
UNION ALL
SELECT 'Empleados', COUNT(*) FROM Empleados
UNION ALL
SELECT 'Tarjetas', COUNT(*) FROM Tarjetas
UNION ALL
SELECT 'Productos', COUNT(*) FROM Productos
UNION ALL
SELECT 'Compras', COUNT(*) FROM Compras
UNION ALL
SELECT 'Recompensas', COUNT(*) FROM Recompensas
UNION ALL
SELECT 'Canjes', COUNT(*) FROM Canjes
UNION ALL
SELECT 'Movimientos', COUNT(*) FROM Movimientos;
GO
USE CoffiDB;
GO

INSERT INTO Usuarios (Nombre, Correo, Rol)
VALUES
('Mariana Rodriguez', 'mar@gmail.com', 'Estudiante'),
('Carlos Perez', 'carlos@gmail.com', 'Empleado'),
('Maria Torres', 'maria@gmail.com', 'Estudiante');

INSERT INTO Estudiantes
(UsuarioID, Matricula, Carrera, Semestre)
VALUES
(1, '2301001', 'Ingenieria en TIC', 4),
(3, '2301002', 'Ingenieria Industrial', 3);

INSERT INTO Cafeterias
(Nombre, Ubicacion, Telefono)
VALUES
('Cafeteria Juanitas', 'Frente de Biblioteca', '4491234567'),
('Cafeteria 2', 'Area de Industrial', '4497654321');

INSERT INTO Empleados
(UsuarioID, CafeteriaID, Puesto)
VALUES
(2, 'Juanitas1', 'Cajero');

INSERT INTO Tarjetas
(Codigo, EstudianteID, Estado)
VALUES
('COFFI001', 1, 'Activa'),
('COFFI002', 2, 'Activa');

INSERT INTO Compras
(TarjetaID, EmpleadoID, CafeteriaID, Importe)
VALUES
(1, 1, 1, 50.00),
(1, 1, 1, 35.00),
(2, 1, 1, 80.00);

INSERT INTO Recompensas
(Nombre, Descripcion, PuntosNecesarios)
VALUES
('Cafe gratis', 'Un cafe americano', 50),
('Descuento', 'Descuento de 20 pesos', 100),
('Producto gratis', 'Un producto de cafeteria', 150);

INSERT INTO Movimientos
(EstudianteID, CompraID, Tipo, Puntos)
VALUES
(1, 1, 'Ganado', 10),
(1, 2, 'Ganado', 7),
(2, 3, 'Ganado', 16);

INSERT INTO Movimientos
(EstudianteID, RecompensaID, Tipo, Puntos)
VALUES
(1, 1, 'Utilizado', 50);


======

-- Crear la base de datos principal de COFFI
CREATE DATABASE CoffiDB;
GO

-- Seleccionar la base de datos de COFFI
USE CoffiDB;
GO

-- Comprobar que estamos utilizando la base de datos correcta
SELECT DB_NAME() AS BaseDeDatosActual;
GO
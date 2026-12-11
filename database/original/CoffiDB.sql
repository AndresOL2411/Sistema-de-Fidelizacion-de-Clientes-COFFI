CREATE DATABASE CoffiDB;
GO

USE CoffiDB;
GO

CREATE TABLE Usuarios (
    UsuarioID INT IDENTITY(1,1) PRIMARY KEY,
    Nombre VARCHAR(100) NOT NULL,
    Correo VARCHAR(100) UNIQUE NOT NULL,
    Rol VARCHAR(20) NOT NULL
);

CREATE TABLE Estudiantes (
    EstudianteID INT IDENTITY(1,1) PRIMARY KEY,
    UsuarioID INT UNIQUE NOT NULL,
    Matricula VARCHAR(20) UNIQUE NOT NULL,
    Carrera VARCHAR(100),
    Semestre INT,

    FOREIGN KEY (UsuarioID)
    REFERENCES Usuarios(UsuarioID)
);

CREATE TABLE Cafeterias (
    CafeteriaID INT IDENTITY(1,1) PRIMARY KEY,
    Nombre VARCHAR(100) NOT NULL,
    Ubicacion VARCHAR(150),
    Telefono VARCHAR(15)
);

CREATE TABLE Empleados (
    EmpleadoID INT IDENTITY(1,1) PRIMARY KEY,
    UsuarioID INT UNIQUE NOT NULL,
    CafeteriaID INT NOT NULL,
    Puesto VARCHAR(50),

    FOREIGN KEY (UsuarioID)
    REFERENCES Usuarios(UsuarioID),

    FOREIGN KEY (CafeteriaID)
    REFERENCES Cafeterias(CafeteriaID)
);

CREATE TABLE Tarjetas (
    TarjetaID INT IDENTITY(1,1) PRIMARY KEY,
    Codigo VARCHAR(50) UNIQUE NOT NULL,
    EstudianteID INT NOT NULL,
    Estado VARCHAR(20) DEFAULT 'Activa',

    FOREIGN KEY (EstudianteID)
    REFERENCES Estudiantes(EstudianteID)
);

CREATE TABLE Compras (
    CompraID INT IDENTITY(1,1) PRIMARY KEY,
    TarjetaID INT NOT NULL,
    EmpleadoID INT NOT NULL,
    CafeteriaID INT NOT NULL,
    Importe DECIMAL(10,2) NOT NULL,
    Fecha DATETIME DEFAULT GETDATE(),

    FOREIGN KEY (TarjetaID)
    REFERENCES Tarjetas(TarjetaID),

    FOREIGN KEY (EmpleadoID)
    REFERENCES Empleados(EmpleadoID),

    FOREIGN KEY (CafeteriaID)
    REFERENCES Cafeterias(CafeteriaID),

    CHECK (Importe > 0)
);

CREATE TABLE Recompensas (
    RecompensaID INT IDENTITY(1,1) PRIMARY KEY,
    Nombre VARCHAR(100) NOT NULL,
    Descripcion VARCHAR(200),
    PuntosNecesarios INT NOT NULL,
    Disponible BIT DEFAULT 1,

    CHECK (PuntosNecesarios > 0)
);

CREATE TABLE Movimientos (
    MovimientoID INT IDENTITY(1,1) PRIMARY KEY,
    EstudianteID INT NOT NULL,
    CompraID INT NULL,
    RecompensaID INT NULL,
    Tipo VARCHAR(20) NOT NULL,
    Puntos INT NOT NULL,
    Fecha DATETIME DEFAULT GETDATE(),

    FOREIGN KEY (EstudianteID)
    REFERENCES Estudiantes(EstudianteID),

    FOREIGN KEY (CompraID)
    REFERENCES Compras(CompraID),

    FOREIGN KEY (RecompensaID)
    REFERENCES Recompensas(RecompensaID),

    CHECK (Tipo IN ('Ganado', 'Utilizado', 'Ajuste')),
    CHECK (Puntos > 0)
);

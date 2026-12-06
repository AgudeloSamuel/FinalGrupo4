CREATE DATABASE IF NOT EXISTS autenticacion_db;

USE autenticacion_db;

CREATE TABLE IF NOT EXISTS roles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    correo VARCHAR(150) NOT NULL UNIQUE,
    contrasena VARCHAR(255) NOT NULL,
    rol_id INT NOT NULL,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_usuarios_rol FOREIGN KEY (rol_id) REFERENCES roles(id)
);

INSERT IGNORE INTO roles (id, nombre) VALUES
    (1, 'ADMIN'),
    (2, 'RECEPCIONISTA'),
    (3, 'HUESPED');

INSERT IGNORE INTO usuarios (id, nombre, correo, contrasena, rol_id) VALUES
    (1, 'Administrador StayHub', 'admin@stayhub.com', '$2b$10$eEiq1lPrWQmZmAFzqCrMAuQLYnMWgOUBOdVRx9YKaLGvhFG/IDjxa', 1),
    (2, 'Recepción Sede Centro', 'recepcion@stayhub.com', '$2b$10$RCI35aYCYslrTbwaqTfSw.cotQ.U/HHW0AmDYCCNYgr.9dwfWe0nS', 2),
    (3, 'Laura Gómez', 'huesped@stayhub.com', '$2b$10$6zWEJmY81MZnjFxI7Vx3zezLxbGxI1sEf9h1fs2wdTwG5hVfYHDJG', 3);

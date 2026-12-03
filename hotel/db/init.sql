CREATE DATABASE IF NOT EXISTS hotel_db;

USE hotel_db;

CREATE TABLE IF NOT EXISTS sedes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    ciudad VARCHAR(100) NOT NULL,
    direccion VARCHAR(150) NOT NULL,
    activa BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS tipos_habitacion (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL UNIQUE,
    capacidad INT NOT NULL,
    precio_base DECIMAL(12,2) NOT NULL
);

CREATE TABLE IF NOT EXISTS habitaciones (
    id INT AUTO_INCREMENT PRIMARY KEY,
    sede_id INT NOT NULL,
    tipo_habitacion_id INT NOT NULL,
    numero VARCHAR(10) NOT NULL,
    estado VARCHAR(20) NOT NULL DEFAULT 'DISPONIBLE',
    CONSTRAINT uq_habitaciones_sede_numero UNIQUE (sede_id, numero),
    CONSTRAINT fk_habitaciones_sede FOREIGN KEY (sede_id) REFERENCES sedes(id),
    CONSTRAINT fk_habitaciones_tipo FOREIGN KEY (tipo_habitacion_id) REFERENCES tipos_habitacion(id)
);

CREATE TABLE IF NOT EXISTS temporadas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    sede_id INT NOT NULL,
    nombre VARCHAR(100) NOT NULL,
    fecha_inicio DATE NOT NULL,
    fecha_fin DATE NOT NULL,
    multiplicador DECIMAL(5,2) NOT NULL,
    CONSTRAINT fk_temporadas_sede FOREIGN KEY (sede_id) REFERENCES sedes(id)
);

INSERT IGNORE INTO sedes (id, nombre, ciudad, direccion, activa) VALUES
    (1, 'StayHub Centro', 'Manizales', 'Calle 23 # 21-45', TRUE),
    (2, 'StayHub Playa', 'Cartagena', 'Carrera 1 # 5-80 Bocagrande', TRUE);

INSERT IGNORE INTO tipos_habitacion (id, nombre, capacidad, precio_base) VALUES
    (1, 'Sencilla', 1, 150000.00),
    (2, 'Doble', 2, 220000.00),
    (3, 'Suite', 4, 450000.00);

INSERT IGNORE INTO habitaciones (id, sede_id, tipo_habitacion_id, numero, estado) VALUES
    (1, 1, 1, '101', 'DISPONIBLE'),
    (2, 1, 2, '102', 'DISPONIBLE'),
    (3, 1, 2, '103', 'DISPONIBLE'),
    (4, 1, 3, '201', 'DISPONIBLE'),
    (5, 1, 2, '104', 'MANTENIMIENTO'),
    (6, 2, 2, '101', 'DISPONIBLE'),
    (7, 2, 3, '102', 'DISPONIBLE'),
    (8, 2, 1, '103', 'FUERA_DE_SERVICIO');

INSERT IGNORE INTO temporadas (id, sede_id, nombre, fecha_inicio, fecha_fin, multiplicador) VALUES
    (1, 1, 'Temporada alta de fin de año', '2026-12-15', '2027-01-15', 1.50),
    (2, 1, 'Vacaciones de mitad de año', '2027-06-15', '2027-07-15', 1.20),
    (3, 2, 'Temporada alta de fin de año', '2026-12-10', '2027-01-20', 1.80),
    (4, 2, 'Vacaciones de mitad de año', '2027-06-15', '2027-07-15', 1.30);

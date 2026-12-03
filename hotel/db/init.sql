CREATE DATABASE IF NOT EXISTS hotel_db;

USE hotel_db;

CREATE TABLE IF NOT EXISTS sedes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    ciudad VARCHAR(100) NOT NULL,
    direccion VARCHAR(150) NOT NULL,
    activa BOOLEAN NOT NULL DEFAULT TRUE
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

INSERT IGNORE INTO temporadas (id, sede_id, nombre, fecha_inicio, fecha_fin, multiplicador) VALUES
    (1, 1, 'Temporada alta de fin de año', '2026-12-15', '2027-01-15', 1.50),
    (2, 1, 'Vacaciones de mitad de año', '2027-06-15', '2027-07-15', 1.20),
    (3, 2, 'Temporada alta de fin de año', '2026-12-10', '2027-01-20', 1.80),
    (4, 2, 'Vacaciones de mitad de año', '2027-06-15', '2027-07-15', 1.30);

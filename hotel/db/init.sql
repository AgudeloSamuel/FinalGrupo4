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

CREATE TABLE IF NOT EXISTS huespedes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT NULL UNIQUE,
    documento VARCHAR(20) NOT NULL UNIQUE,
    nombre VARCHAR(100) NOT NULL,
    correo VARCHAR(150) NOT NULL,
    telefono VARCHAR(20) NOT NULL
);

CREATE TABLE IF NOT EXISTS reservas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    huesped_id INT NOT NULL,
    habitacion_id INT NOT NULL,
    sede_id INT NOT NULL,
    fecha_entrada DATE NOT NULL,
    fecha_salida DATE NOT NULL,
    numero_huespedes INT NOT NULL,
    estado VARCHAR(20) NOT NULL,
    valor_total DECIMAL(12,2) NOT NULL,
    valor_penalidad DECIMAL(12,2) NOT NULL DEFAULT 0,
    fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
    fecha_cancelacion DATETIME NULL,
    fecha_check_in DATETIME NULL,
    fecha_check_out DATETIME NULL,
    INDEX idx_reservas_habitacion_fechas (habitacion_id, fecha_entrada, fecha_salida),
    CONSTRAINT fk_reservas_huesped FOREIGN KEY (huesped_id) REFERENCES huespedes(id),
    CONSTRAINT fk_reservas_habitacion FOREIGN KEY (habitacion_id) REFERENCES habitaciones(id),
    CONSTRAINT fk_reservas_sede FOREIGN KEY (sede_id) REFERENCES sedes(id)
);

CREATE TABLE IF NOT EXISTS noches_reserva (
    id INT AUTO_INCREMENT PRIMARY KEY,
    reserva_id INT NOT NULL,
    fecha DATE NOT NULL,
    precio_base DECIMAL(12,2) NOT NULL,
    multiplicador DECIMAL(5,2) NOT NULL,
    valor DECIMAL(12,2) NOT NULL,
    CONSTRAINT uq_noches_reserva_fecha UNIQUE (reserva_id, fecha),
    CONSTRAINT fk_noches_reserva FOREIGN KEY (reserva_id) REFERENCES reservas(id)
);

CREATE TABLE IF NOT EXISTS consumos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    reserva_id INT NOT NULL,
    tipo VARCHAR(20) NOT NULL,
    descripcion VARCHAR(150) NOT NULL,
    cantidad INT NOT NULL,
    valor_unitario DECIMAL(12,2) NOT NULL,
    valor_total DECIMAL(12,2) NOT NULL,
    fecha DATETIME NOT NULL,
    CONSTRAINT fk_consumos_reserva FOREIGN KEY (reserva_id) REFERENCES reservas(id)
);

CREATE TABLE IF NOT EXISTS facturas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    reserva_id INT NOT NULL UNIQUE,
    sede_id INT NOT NULL,
    valor_habitacion DECIMAL(12,2) NOT NULL,
    valor_consumos DECIMAL(12,2) NOT NULL,
    subtotal DECIMAL(12,2) NOT NULL,
    iva DECIMAL(12,2) NOT NULL,
    total DECIMAL(12,2) NOT NULL,
    fecha_emision DATETIME NOT NULL,
    CONSTRAINT fk_facturas_reserva FOREIGN KEY (reserva_id) REFERENCES reservas(id),
    CONSTRAINT fk_facturas_sede FOREIGN KEY (sede_id) REFERENCES sedes(id)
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

INSERT IGNORE INTO huespedes (id, usuario_id, documento, nombre, correo, telefono) VALUES
    (1, 3, '1053800111', 'Laura Gómez', 'huesped@stayhub.com', '3001112233'),
    (2, NULL, '1053800222', 'Carlos Pérez', 'carlos.perez@correo.com', '3104445566');

INSERT IGNORE INTO reservas (id, huesped_id, habitacion_id, sede_id, fecha_entrada, fecha_salida, numero_huespedes, estado, valor_total, valor_penalidad, fecha_creacion, fecha_cancelacion, fecha_check_in, fecha_check_out) VALUES
    (1, 2, 2, 1, '2026-11-10', '2026-11-13', 2, 'FINALIZADA', 660000.00, 0.00, '2026-11-01 10:00:00', NULL, '2026-11-10 15:20:00', '2026-11-13 11:00:00'),
    (2, 1, 6, 2, '2026-11-20', '2026-11-22', 2, 'CANCELADA', 440000.00, 220000.00, '2026-11-05 09:00:00', '2026-11-19 10:00:00', NULL, NULL),
    (3, 2, 7, 2, '2026-11-25', '2026-11-28', 3, 'FINALIZADA', 1350000.00, 0.00, '2026-11-10 08:30:00', NULL, '2026-11-25 15:05:00', '2026-11-28 10:30:00'),
    (4, 1, 3, 1, '2026-11-30', '2026-12-03', 2, 'EN_CURSO', 660000.00, 0.00, '2026-11-20 12:00:00', NULL, '2026-11-30 15:30:00', NULL),
    (5, 2, 1, 1, '2026-11-15', '2026-11-16', 1, 'CANCELADA', 150000.00, 0.00, '2026-11-01 11:00:00', '2026-11-05 16:00:00', NULL, NULL);

INSERT IGNORE INTO noches_reserva (id, reserva_id, fecha, precio_base, multiplicador, valor) VALUES
    (1, 1, '2026-11-10', 220000.00, 1.00, 220000.00),
    (2, 1, '2026-11-11', 220000.00, 1.00, 220000.00),
    (3, 1, '2026-11-12', 220000.00, 1.00, 220000.00),
    (4, 2, '2026-11-20', 220000.00, 1.00, 220000.00),
    (5, 2, '2026-11-21', 220000.00, 1.00, 220000.00),
    (6, 3, '2026-11-25', 450000.00, 1.00, 450000.00),
    (7, 3, '2026-11-26', 450000.00, 1.00, 450000.00),
    (8, 3, '2026-11-27', 450000.00, 1.00, 450000.00),
    (9, 4, '2026-11-30', 220000.00, 1.00, 220000.00),
    (10, 4, '2026-12-01', 220000.00, 1.00, 220000.00),
    (11, 4, '2026-12-02', 220000.00, 1.00, 220000.00),
    (12, 5, '2026-11-15', 150000.00, 1.00, 150000.00);

INSERT IGNORE INTO consumos (id, reserva_id, tipo, descripcion, cantidad, valor_unitario, valor_total, fecha) VALUES
    (1, 1, 'RESTAURANTE', 'Cena para dos', 1, 85000.00, 85000.00, '2026-11-11 20:00:00'),
    (2, 1, 'LAVANDERIA', 'Lavado de ropa', 2, 15000.00, 30000.00, '2026-11-12 09:00:00'),
    (3, 3, 'MINIBAR', 'Bebidas y snacks', 3, 15000.00, 45000.00, '2026-11-26 22:00:00'),
    (4, 4, 'RESTAURANTE', 'Desayuno a la habitación', 2, 28000.00, 56000.00, '2026-12-01 08:00:00');

INSERT IGNORE INTO facturas (id, reserva_id, sede_id, valor_habitacion, valor_consumos, subtotal, iva, total, fecha_emision) VALUES
    (1, 1, 1, 660000.00, 115000.00, 775000.00, 147250.00, 922250.00, '2026-11-13 11:00:00'),
    (2, 3, 2, 1350000.00, 45000.00, 1395000.00, 265050.00, 1660050.00, '2026-11-28 10:30:00');

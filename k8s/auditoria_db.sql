CREATE DATABASE IF NOT EXISTS auditoria_db;

USE auditoria_db;

CREATE TABLE IF NOT EXISTS eventos_auditoria (
    id INT AUTO_INCREMENT PRIMARY KEY,
    servicio_origen VARCHAR(50) NOT NULL,
    tipo_evento VARCHAR(20) NOT NULL,
    accion VARCHAR(20) NOT NULL,
    usuario_id INT NULL,
    usuario VARCHAR(150) NULL,
    rol VARCHAR(50) NULL,
    metodo VARCHAR(10) NULL,
    ruta VARCHAR(255) NULL,
    codigo_respuesta INT NULL,
    ip VARCHAR(64) NULL,
    entidad VARCHAR(50) NULL,
    registro_id VARCHAR(50) NULL,
    estado_anterior JSON NULL,
    estado_nuevo JSON NULL,
    fecha DATETIME(3) NOT NULL,
    INDEX idx_eventos_usuario (usuario),
    INDEX idx_eventos_servicio (servicio_origen),
    INDEX idx_eventos_registro (entidad, registro_id),
    INDEX idx_eventos_fecha (fecha)
);

DROP TRIGGER IF EXISTS eventos_auditoria_sin_actualizar;

CREATE TRIGGER eventos_auditoria_sin_actualizar
    BEFORE UPDATE ON eventos_auditoria
    FOR EACH ROW
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Los eventos de auditoría son inmutables';

DROP TRIGGER IF EXISTS eventos_auditoria_sin_eliminar;

CREATE TRIGGER eventos_auditoria_sin_eliminar
    BEFORE DELETE ON eventos_auditoria
    FOR EACH ROW
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Los eventos de auditoría son inmutables';

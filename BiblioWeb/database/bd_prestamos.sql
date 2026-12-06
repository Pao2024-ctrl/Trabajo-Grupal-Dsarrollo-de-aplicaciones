
-- BiblioWeb - Microservicio de Prestamos
-- Creación de la base de datos

CREATE DATABASE IF NOT EXISTS bd_prestamos
CHARACTER SET utf8mb4;

USE bd_prestamos;

-- Creación de la tabla de prestamos

CREATE TABLE IF NOT EXISTS bd_prestamos.prestamos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT NOT NULL,
    libro_id INT NOT NULL,
    fecha_prestamo TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    fecha_devolucion DATE NOT NULL,
    estado ENUM('Activo', 'Devuelto') DEFAULT 'Activo'
);

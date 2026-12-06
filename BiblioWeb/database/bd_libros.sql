
-- BiblioWeb - Microservicio de Libros
-- Creación de la base de datos

CREATE DATABASE IF NOT EXISTS bd_libros
CHARACTER SET utf8mb4;

USE bd_libros;

-- Creación de la tabla de libros

CREATE TABLE IF NOT EXISTS bd_libros.libros (
    id INT AUTO_INCREMENT PRIMARY KEY,
    titulo VARCHAR(200) NOT NULL,
    autor VARCHAR(150) NOT NULL,
    categoria VARCHAR(100) NOT NULL,
    isbn VARCHAR(20) NOT NULL UNIQUE,
    disponible BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

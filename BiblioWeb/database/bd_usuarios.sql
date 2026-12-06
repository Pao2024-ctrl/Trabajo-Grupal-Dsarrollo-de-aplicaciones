-- BiblioWeb - Microservicio de Usuarios
-- Creación de la base de datos

CREATE DATABASE IF NOT EXISTS bd_usuarios
CHARACTER SET utf8mb4;

USE bd_usuarios;

-- Creación de la tabla de usuarios

CREATE TABLE IF NOT EXISTS bd_usuarios.usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    apellido VARCHAR(100) NOT NULL,
    cedula VARCHAR(10) NOT NULL UNIQUE,
    correo VARCHAR(150) NOT NULL UNIQUE,
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
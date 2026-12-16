-- Esquema de referencia. No es obligatorio: con spring.jpa.hibernate.ddl-auto=update Hibernate crea las tablas al iniciar.
CREATE DATABASE IF NOT EXISTS vulkania_gas_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE vulkania_gas_db;

CREATE TABLE IF NOT EXISTS usuarios (
                                        id        BIGINT AUTO_INCREMENT PRIMARY KEY,
                                        nombre    VARCHAR(255) NOT NULL,
    rut       VARCHAR(255) NOT NULL UNIQUE,
    email     VARCHAR(255) NOT NULL UNIQUE,
    password  VARCHAR(255) NOT NULL,                       -- hash BCrypt
    rol       VARCHAR(255) NOT NULL DEFAULT 'CLIENTE',     -- CLIENTE | ADMIN
    estado    VARCHAR(255) NOT NULL DEFAULT 'ACTIVO'       -- ACTIVO | INACTIVO
    );

CREATE TABLE IF NOT EXISTS productos (
                                         id          BIGINT AUTO_INCREMENT PRIMARY KEY,
                                         nombre      VARCHAR(255) NOT NULL,
    descripcion VARCHAR(255),
    precio      INT NOT NULL,
    categoria   VARCHAR(255) NOT NULL,
    peso        VARCHAR(255),
    stock       INT NOT NULL,
    destacado   BIT(1),
    imagen      VARCHAR(255)
    );

-- Base de datos de la Agenda de Tareas
-- Importar desde phpMyAdmin (local) o desde la consola de Clever Cloud (deploy)

CREATE DATABASE IF NOT EXISTS `agenda_tareas` CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE `agenda_tareas`;

CREATE TABLE IF NOT EXISTS `tareas` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `tarea` VARCHAR(100) NOT NULL,
  `tipo` VARCHAR(50) NOT NULL,
  `fecha` DATE NOT NULL,
  `descripcion` VARCHAR(500) NOT NULL,
  `ubicacion` VARCHAR(150) NOT NULL,
  `imagen` VARCHAR(500) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

INSERT INTO `tareas` (`tarea`, `tipo`, `fecha`, `descripcion`, `ubicacion`, `imagen`) VALUES
('Entregar TP de Programacion', 'Estudio', '2026-12-16', 'Subir el link del repo y del sitio publicado', 'Escuela', NULL),
('Comprar materiales', 'Compras', '2026-12-10', 'Cables y resistencias para el taller', 'Ferreteria', NULL);

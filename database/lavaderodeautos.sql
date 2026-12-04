-- Base de datos ALMA Detailing | Importar desde phpMyAdmin (pestaña Importar)
CREATE DATABASE IF NOT EXISTS lavaderodeautos CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE lavaderodeautos;
SET FOREIGN_KEY_CHECKS=0;
DROP TABLE IF EXISTS detalle_reserva, reservas, vehiculos, clientes, servicios;
SET FOREIGN_KEY_CHECKS=1;

CREATE TABLE clientes (
  id_cliente INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(120) NOT NULL,
  telefono VARCHAR(30) NOT NULL,
  email VARCHAR(120) NOT NULL,
  UNIQUE KEY uq_cliente_email (email)
) ENGINE=InnoDB;

CREATE TABLE vehiculos (
  id_vehiculo INT AUTO_INCREMENT PRIMARY KEY,
  id_cliente INT NOT NULL,
  patente VARCHAR(10) NOT NULL,
  tipo_vehiculo ENUM('Auto','SUV','Camioneta','Utilitario') NOT NULL,
  marca VARCHAR(40) NOT NULL,
  modelo VARCHAR(60) NOT NULL,
  tamano ENUM('Pequeño','Mediano','Grande') NOT NULL,
  UNIQUE KEY uq_cliente_patente (id_cliente, patente),
  CONSTRAINT fk_veh_cli FOREIGN KEY (id_cliente) REFERENCES clientes(id_cliente) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE servicios (
  id_servicio INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(80) NOT NULL,
  precio DECIMAL(10,2) NOT NULL,
  descripcion TEXT NOT NULL,
  incluye TEXT NOT NULL COMMENT 'Items separados por |',
  duracion INT NOT NULL COMMENT 'Minutos',
  imagen VARCHAR(120) NOT NULL,
  CONSTRAINT ck_serv_precio CHECK (precio >= 0),
  CONSTRAINT ck_serv_dur CHECK (duracion > 0)
) ENGINE=InnoDB;

CREATE TABLE reservas (
  id_reserva INT AUTO_INCREMENT PRIMARY KEY,
  id_cliente INT NOT NULL,
  id_vehiculo INT NOT NULL,
  fecha DATE NOT NULL,
  horario TIME NOT NULL,
  total DECIMAL(10,2) NOT NULL,
  estado ENUM('confirmada','cancelada','completada') NOT NULL DEFAULT 'confirmada',
  fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_turno (fecha, horario),
  CONSTRAINT ck_res_total CHECK (total >= 0),
  CONSTRAINT fk_res_cli FOREIGN KEY (id_cliente) REFERENCES clientes(id_cliente),
  CONSTRAINT fk_res_veh FOREIGN KEY (id_vehiculo) REFERENCES vehiculos(id_vehiculo)
) ENGINE=InnoDB;

CREATE TABLE detalle_reserva (
  id_detalle INT AUTO_INCREMENT PRIMARY KEY,
  id_reserva INT NOT NULL,
  id_servicio INT NOT NULL,
  precio_unitario DECIMAL(10,2) NOT NULL,
  UNIQUE KEY uq_res_serv (id_reserva, id_servicio),
  CONSTRAINT ck_det_precio CHECK (precio_unitario >= 0),
  CONSTRAINT fk_det_res FOREIGN KEY (id_reserva) REFERENCES reservas(id_reserva) ON DELETE CASCADE,
  CONSTRAINT fk_det_ser FOREIGN KEY (id_servicio) REFERENCES servicios(id_servicio)
) ENGINE=InnoDB;

INSERT INTO servicios (nombre,precio,descripcion,incluye,duracion,imagen) VALUES
('Lavado exterior',8000,'Lavado a mano de la carrocería con shampoo neutro y secado sin marcas.','Prelavado con espuma|Lavado a mano|Limpieza de llantas|Secado con microfibra|Brillo de cubiertas',45,'img/limpieza-exterior.jpg'),
('Limpieza interior',9000,'Aspirado y limpieza completa de la cabina para un interior fresco y prolijo.','Aspirado de alfombras y asientos|Limpieza de tablero y puertas|Limpieza de vidrios interiores|Aromatizante',60,'img/interior.jpg'),
('Lavado completo',15000,'Combina el lavado exterior y la limpieza interior en un solo turno.','Todo el lavado exterior|Toda la limpieza interior|Cera líquida de protección rápida',90,'img/lavado-completo.png'),
('Lavado de motor',7000,'Limpieza segura del compartimento del motor con productos desengrasantes.','Protección de componentes eléctricos|Desengrasado|Enjuague controlado|Acondicionador de plásticos',40,'img/lavado-motor.png'),
('Limpieza profunda',25000,'Limpieza intensiva de cada rincón, ideal para autos con mucho uso.','Lavado completo|Limpieza de zonas difíciles|Eliminación de manchas|Desinfección de cabina',150,'img/limpieza-profunda.png'),
('Limpieza de tapizados',18000,'Lavado por extracción de asientos y alfombras, elimina manchas y olores.','Tratamiento de manchas|Extracción de suciedad|Desodorización|Secado asistido',120,'img/tapizados.png'),
('Pulido y encerado',30000,'Pulido para recuperar el brillo de la pintura y encerado protector.','Descontaminado de pintura|Pulido de una etapa|Encerado protector|Acabado con microfibra',180,'img/pulido-encerado.png'),
('Detailing',55000,'Restauración y protección completa del vehículo, nivel premium.','Lavado completo y limpieza profunda|Pulido y encerado|Tratamiento de tapizados|Protección de plásticos y cubiertas',300,'img/detailing.jpg');

-- =====================================================
-- Esquema de Base de Datos para Mantención Preventiva
-- =====================================================

-- Tabla principal de mantención preventiva
CREATE TABLE IF NOT EXISTS `preventive_maintenances` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `branch_office_id` INT(11) NOT NULL,
  `address` VARCHAR(255) DEFAULT NULL,
  `maintenance_date` DATE NOT NULL,
  `technician_name` VARCHAR(255) NOT NULL,
  `manager_name` VARCHAR(255) NOT NULL,
  `detected_failures` TEXT DEFAULT NULL,
  `corrective_actions` TEXT DEFAULT NULL,
  `technician_signature` TEXT DEFAULT NULL COMMENT 'Base64 encoded signature image',
  `manager_signature` TEXT DEFAULT NULL COMMENT 'Base64 encoded signature image',
  `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_branch_office_id` (`branch_office_id`),
  KEY `idx_maintenance_date` (`maintenance_date`),
  CONSTRAINT `fk_preventive_maintenance_branch_office` 
    FOREIGN KEY (`branch_office_id`) 
    REFERENCES `branch_offices` (`id`) 
    ON DELETE RESTRICT 
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabla de secciones del formulario
CREATE TABLE IF NOT EXISTS `preventive_maintenance_sections` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `section_number` INT(11) NOT NULL,
  `section_name` VARCHAR(255) NOT NULL,
  `section_name_es` VARCHAR(255) NOT NULL COMMENT 'Nombre en español para referencia',
  `is_active` TINYINT(1) DEFAULT 1,
  `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_section_number` (`section_number`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabla de items de cada sección
CREATE TABLE IF NOT EXISTS `preventive_maintenance_items` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `section_id` INT(11) NOT NULL,
  `item_key` VARCHAR(100) NOT NULL COMMENT 'Clave única del item (ej: external_cleaning)',
  `item_name` VARCHAR(255) NOT NULL COMMENT 'Nombre del item en español',
  `item_order` INT(11) DEFAULT 0 COMMENT 'Orden de visualización',
  `is_active` TINYINT(1) DEFAULT 1,
  `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_section_item_key` (`section_id`, `item_key`),
  KEY `idx_section_id` (`section_id`),
  CONSTRAINT `fk_maintenance_item_section` 
    FOREIGN KEY (`section_id`) 
    REFERENCES `preventive_maintenance_sections` (`id`) 
    ON DELETE RESTRICT 
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabla de respuestas de mantención preventiva
-- Almacena las respuestas (1=Sí, 2=No, 3=N/A) y observaciones para cada item
CREATE TABLE IF NOT EXISTS `preventive_maintenance_responses` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `preventive_maintenance_id` INT(11) NOT NULL,
  `item_id` INT(11) NOT NULL,
  `response_value` INT(11) DEFAULT NULL COMMENT '1=Sí, 2=No, 3=N/A',
  `observation` TEXT DEFAULT NULL,
  `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_maintenance_item` (`preventive_maintenance_id`, `item_id`),
  KEY `idx_preventive_maintenance_id` (`preventive_maintenance_id`),
  KEY `idx_item_id` (`item_id`),
  KEY `idx_response_value` (`response_value`),
  CONSTRAINT `fk_response_maintenance` 
    FOREIGN KEY (`preventive_maintenance_id`) 
    REFERENCES `preventive_maintenances` (`id`) 
    ON DELETE CASCADE 
    ON UPDATE CASCADE,
  CONSTRAINT `fk_response_item` 
    FOREIGN KEY (`item_id`) 
    REFERENCES `preventive_maintenance_items` (`id`) 
    ON DELETE RESTRICT 
    ON UPDATE CASCADE,
  CONSTRAINT `chk_response_value` 
    CHECK (`response_value` IN (1, 2, 3) OR `response_value` IS NULL)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- Datos iniciales: Secciones
-- =====================================================
INSERT INTO `preventive_maintenance_sections` (`section_number`, `section_name`, `section_name_es`) VALUES
(1, 'Ticket Dispenser', 'Expendedora de Ticket'),
(2, 'Access Barrier', 'Barrera de Acceso'),
(3, 'Ticket Validator', 'Validadora de Ticket'),
(4, 'Exit Barrier', 'Barrera de Salida'),
(5, 'Manual Payment Box', 'Caja de Pago Manual'),
(6, 'Automatic Payment Box', 'Caja de Pago Automática / Autoservicio'),
(7, 'General System', 'Sistema General')
ON DUPLICATE KEY UPDATE `section_name_es` = VALUES(`section_name_es`);

-- =====================================================
-- Datos iniciales: Items de Sección 1 (Expendedora de Ticket)
-- =====================================================
INSERT INTO `preventive_maintenance_items` (`section_id`, `item_key`, `item_name`, `item_order`) VALUES
((SELECT id FROM preventive_maintenance_sections WHERE section_number = 1), 'external_cleaning', 'Limpieza exterior del equipo', 1),
((SELECT id FROM preventive_maintenance_sections WHERE section_number = 1), 'printer_cleaning', 'Limpieza impresora', 2),
((SELECT id FROM preventive_maintenance_sections WHERE section_number = 1), 'sensor_review', 'Revisión sensor', 3),
((SELECT id FROM preventive_maintenance_sections WHERE section_number = 1), 'print_verification', 'Verificación impresión', 4),
((SELECT id FROM preventive_maintenance_sections WHERE section_number = 1), 'paper_stock_review', 'Revisión stock papel', 5),
((SELECT id FROM preventive_maintenance_sections WHERE section_number = 1), 'ticket_emission_test', 'Prueba emisión ticket', 6),
((SELECT id FROM preventive_maintenance_sections WHERE section_number = 1), 'electrical_network_review', 'Revisión red eléctrica', 7)
ON DUPLICATE KEY UPDATE `item_name` = VALUES(`item_name`);

-- =====================================================
-- Datos iniciales: Items de Sección 2 (Barrera de Acceso)
-- =====================================================
INSERT INTO `preventive_maintenance_items` (`section_id`, `item_key`, `item_name`, `item_order`) VALUES
((SELECT id FROM preventive_maintenance_sections WHERE section_number = 2), 'interior_cleaning', 'Limpieza Interior', 1),
((SELECT id FROM preventive_maintenance_sections WHERE section_number = 2), 'arm_structure_review', 'Revisión brazo y estructura', 2),
((SELECT id FROM preventive_maintenance_sections WHERE section_number = 2), 'bolts_anchors_adjustment', 'Ajuste pernos y anclajes', 3),
((SELECT id FROM preventive_maintenance_sections WHERE section_number = 2), 'open_close_test', 'Prueba apertura/cierre', 4),
((SELECT id FROM preventive_maintenance_sections WHERE section_number = 2), 'loop_review', 'Revisión Loop', 5),
((SELECT id FROM preventive_maintenance_sections WHERE section_number = 2), 'motor_lubrication', 'Lubricación motor', 6)
ON DUPLICATE KEY UPDATE `item_name` = VALUES(`item_name`);

-- =====================================================
-- Datos iniciales: Items de Sección 3 (Validadora de Ticket)
-- =====================================================
INSERT INTO `preventive_maintenance_items` (`section_id`, `item_key`, `item_name`, `item_order`) VALUES
((SELECT id FROM preventive_maintenance_sections WHERE section_number = 3), 'reader_cleaning', 'Limpieza lector', 1),
((SELECT id FROM preventive_maintenance_sections WHERE section_number = 3), 'code_qr_reading_test', 'Prueba lectura código / QR', 2),
((SELECT id FROM preventive_maintenance_sections WHERE section_number = 3), 'button_status', 'Estado botón', 3),
((SELECT id FROM preventive_maintenance_sections WHERE section_number = 3), 'network_connection_review', 'Revisión conexión red', 4),
((SELECT id FROM preventive_maintenance_sections WHERE section_number = 3), 'subscriber_card_test', 'Prueba tarjeta abonados', 5),
((SELECT id FROM preventive_maintenance_sections WHERE section_number = 3), 'server_communication_verification', 'Verificación comunicación servidor', 6)
ON DUPLICATE KEY UPDATE `item_name` = VALUES(`item_name`);

-- =====================================================
-- Datos iniciales: Items de Sección 4 (Barrera de Salida)
-- =====================================================
INSERT INTO `preventive_maintenance_items` (`section_id`, `item_key`, `item_name`, `item_order`) VALUES
((SELECT id FROM preventive_maintenance_sections WHERE section_number = 4), 'cabinet_cleaning', 'Limpieza gabinete', 1),
((SELECT id FROM preventive_maintenance_sections WHERE section_number = 4), 'arm_review', 'Revisión brazo', 2),
((SELECT id FROM preventive_maintenance_sections WHERE section_number = 4), 'automatic_opening_test', 'Prueba apertura automática', 3),
((SELECT id FROM preventive_maintenance_sections WHERE section_number = 4), 'magnetic_loop_review', 'Revisión lazo magnético', 4)
ON DUPLICATE KEY UPDATE `item_name` = VALUES(`item_name`);

-- =====================================================
-- Datos iniciales: Items de Sección 5 (Caja de Pago Manual)
-- =====================================================
INSERT INTO `preventive_maintenance_items` (`section_id`, `item_key`, `item_name`, `item_order`) VALUES
((SELECT id FROM preventive_maintenance_sections WHERE section_number = 5), 'equipment_cleaning', 'Limpieza equipo', 1),
((SELECT id FROM preventive_maintenance_sections WHERE section_number = 5), 'receipt_printer_test', 'Prueba impresora boleta', 2),
((SELECT id FROM preventive_maintenance_sections WHERE section_number = 5), 'money_drawer_review', 'Revisión gaveta dinero', 3),
((SELECT id FROM preventive_maintenance_sections WHERE section_number = 5), 'pos_transbank_klap_test', 'Prueba POS / Transbank / Klap', 4),
((SELECT id FROM preventive_maintenance_sections WHERE section_number = 5), 'system_connection_verification', 'Verificación conexión sistema', 5)
ON DUPLICATE KEY UPDATE `item_name` = VALUES(`item_name`);

-- =====================================================
-- Datos iniciales: Items de Sección 6 (Caja de Pago Automática)
-- =====================================================
INSERT INTO `preventive_maintenance_items` (`section_id`, `item_key`, `item_name`, `item_order`) VALUES
((SELECT id FROM preventive_maintenance_sections WHERE section_number = 6), 'touch_screen_cleaning', 'Limpieza pantalla táctil', 1),
((SELECT id FROM preventive_maintenance_sections WHERE section_number = 6), 'ticket_reader_test', 'Prueba lector ticket', 2),
((SELECT id FROM preventive_maintenance_sections WHERE section_number = 6), 'bank_card_reader_test', 'Prueba lector tarjetas bancarias', 3),
((SELECT id FROM preventive_maintenance_sections WHERE section_number = 6), 'banknote_coin_acceptance_test', 'Prueba aceptación billetes/monedas', 4),
((SELECT id FROM preventive_maintenance_sections WHERE section_number = 6), 'change_return_verification', 'Verificación devolución cambio', 5),
((SELECT id FROM preventive_maintenance_sections WHERE section_number = 6), 'printer_review', 'Revisión impresora', 6),
((SELECT id FROM preventive_maintenance_sections WHERE section_number = 6), 'bill_to_bill_review', 'Revisión Bill to Bill', 7),
((SELECT id FROM preventive_maintenance_sections WHERE section_number = 6), 'safes_review', 'Revisión cofres', 8)
ON DUPLICATE KEY UPDATE `item_name` = VALUES(`item_name`);

-- =====================================================
-- Datos iniciales: Items de Sección 7 (Sistema General)
-- =====================================================
INSERT INTO `preventive_maintenance_items` (`section_id`, `item_key`, `item_name`, `item_order`) VALUES
((SELECT id FROM preventive_maintenance_sections WHERE section_number = 7), 'server_operational', 'Servidor operativo', 1),
((SELECT id FROM preventive_maintenance_sections WHERE section_number = 7), 'equipment_communication', 'Comunicación entre equipos', 2),
((SELECT id FROM preventive_maintenance_sections WHERE section_number = 7), 'lpr_camera_functioning', 'Cámara LPR funcionando', 3),
((SELECT id FROM preventive_maintenance_sections WHERE section_number = 7), 'ups_operational', 'UPS operativo', 4),
((SELECT id FROM preventive_maintenance_sections WHERE section_number = 7), 'electrical_panel_reviewed', 'Tablero eléctrico revisado', 5),
((SELECT id FROM preventive_maintenance_sections WHERE section_number = 7), 'network_status', 'Estado red', 6),
((SELECT id FROM preventive_maintenance_sections WHERE section_number = 7), 'signage_good_condition', 'Señalética en buen estado', 7)
ON DUPLICATE KEY UPDATE `item_name` = VALUES(`item_name`);

-- =====================================================
-- Índices adicionales para optimización
-- =====================================================
CREATE INDEX `idx_maintenance_date_desc` ON `preventive_maintenances` (`maintenance_date` DESC);
CREATE INDEX `idx_response_maintenance_item` ON `preventive_maintenance_responses` (`preventive_maintenance_id`, `item_id`);

-- =====================================================
-- Comentarios sobre los valores de respuesta
-- =====================================================
-- response_value: 
--   1 = Sí (Yes)
--   2 = No
--   3 = N/A (Not Applicable)
--   NULL = Sin respuesta

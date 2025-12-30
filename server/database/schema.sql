-- MEDI-LINK Database Schema
-- Création de la base de données
CREATE DATABASE IF NOT EXISTS medilink CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE medilink;

-- Table des utilisateurs
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    role ENUM('patient', 'health_agent', 'admin') DEFAULT 'patient',
    phone VARCHAR(20),
    date_of_birth DATE,
    gender ENUM('M', 'F', 'other'),
    address TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table des symptômes
CREATE TABLE IF NOT EXISTS symptoms (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    recorded_by INT NOT NULL,
    symptom_date DATE NOT NULL,
    temperature DECIMAL(4,1),
    blood_pressure_systolic INT,
    blood_pressure_diastolic INT,
    blood_sugar DECIMAL(5,1),
    pain_level INT CHECK (pain_level BETWEEN 0 AND 10),
    pain_location VARCHAR(100),
    other_symptoms TEXT,
    comments TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (recorded_by) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_date (user_id, symptom_date),
    INDEX idx_recorded_by (recorded_by)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table de l'historique médical
CREATE TABLE IF NOT EXISTS medical_history (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    type ENUM('consultation', 'prescription', 'vaccination', 'test', 'other') NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    date DATE NOT NULL,
    doctor_name VARCHAR(255),
    facility VARCHAR(255),
    documents JSON,
    created_by INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_date (user_id, date),
    INDEX idx_type (type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table des alertes
CREATE TABLE IF NOT EXISTS alerts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    symptom_id INT,
    alert_type VARCHAR(100) NOT NULL,
    severity ENUM('low', 'medium', 'high') NOT NULL,
    message TEXT NOT NULL,
    status ENUM('active', 'acknowledged', 'resolved') DEFAULT 'active',
    acknowledged_by INT,
    acknowledged_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (symptom_id) REFERENCES symptoms(id) ON DELETE SET NULL,
    FOREIGN KEY (acknowledged_by) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_user_status (user_id, status),
    INDEX idx_severity (severity),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table des règles d'alerte (configuration)
CREATE TABLE IF NOT EXISTS alert_rules (
    id INT AUTO_INCREMENT PRIMARY KEY,
    rule_name VARCHAR(100) UNIQUE NOT NULL,
    parameter VARCHAR(50) NOT NULL,
    condition_type ENUM('greater_than', 'less_than', 'between', 'equal', 'persistent') NOT NULL,
    threshold_value DECIMAL(10,2),
    threshold_min DECIMAL(10,2),
    threshold_max DECIMAL(10,2),
    severity ENUM('low', 'medium', 'high') NOT NULL,
    message_template TEXT NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_parameter (parameter),
    INDEX idx_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insertion des règles d'alerte par défaut
INSERT INTO alert_rules (rule_name, parameter, condition_type, threshold_value, severity, message_template) VALUES
('high_fever', 'temperature', 'greater_than', 38.5, 'high', 'Fièvre élevée détectée : {value}°C. Consultation médicale recommandée.'),
('moderate_fever', 'temperature', 'between', NULL, 'medium', 'Fièvre modérée détectée : {value}°C. Surveillance nécessaire.'),
('high_bp_systolic', 'blood_pressure_systolic', 'greater_than', 140, 'high', 'Tension artérielle systolique élevée : {value} mmHg.'),
('low_bp_systolic', 'blood_pressure_systolic', 'less_than', 90, 'high', 'Tension artérielle systolique basse : {value} mmHg.'),
('high_blood_sugar', 'blood_sugar', 'greater_than', 180, 'high', 'Glycémie élevée : {value} mg/dL. Attention diabète.'),
('low_blood_sugar', 'blood_sugar', 'less_than', 70, 'high', 'Hypoglycémie détectée : {value} mg/dL. Action immédiate requise.'),
('moderate_blood_sugar', 'blood_sugar', 'between', NULL, 'medium', 'Glycémie modérément élevée : {value} mg/dL.');

-- Mise à jour des règles avec plages (between)
UPDATE alert_rules SET threshold_min = 37.5, threshold_max = 38.5 WHERE rule_name = 'moderate_fever';
UPDATE alert_rules SET threshold_min = 140, threshold_max = 250 WHERE rule_name = 'moderate_blood_sugar';

-- Insertion d'un utilisateur admin par défaut (mot de passe: admin123)
-- Hash bcrypt pour 'admin123': $2a$10$vI8aWBnW3fID.ZQ4/zo1G.q1lRps.9cGLcZEiGDMVr5yUP1KUOYTa
INSERT INTO users (email, password, first_name, last_name, role) VALUES
('admin@medilink.com', '$2a$10$vI8aWBnW3fID.ZQ4/zo1G.q1lRps.9cGLcZEiGDMVr5yUP1KUOYTa', 'Admin', 'MEDI-LINK', 'admin');

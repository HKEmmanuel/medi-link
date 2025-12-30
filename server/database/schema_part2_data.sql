-- MEDI-LINK Database Schema - Partie 2: Données initiales
-- Exécutez ce fichier APRÈS schema_part1_tables.sql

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

-- Insertion de l'utilisateur admin par défaut
-- Email: admin@medilink.com
-- Mot de passe: admin123
INSERT INTO users (email, password, first_name, last_name, role) VALUES
('admin@medilink.com', '$2a$10$vI8aWBnW3fID.ZQ4/zo1G.q1lRps.9cGLcZEiGDMVr5yUP1KUOYTa', 'Admin', 'MEDI-LINK', 'admin');

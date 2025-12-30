import db from '../config/database.js';
import bcrypt from 'bcryptjs';

class User {
  // Créer un nouvel utilisateur
  static async create(userData) {
    const { email, password, first_name, last_name, role, phone, date_of_birth, gender, address } = userData;
    
    // Hash du mot de passe
    const hashedPassword = await bcrypt.hash(password, 10);
    
    // Convertir undefined en null pour MySQL
    const [result] = await db.execute(
      `INSERT INTO users (email, password, first_name, last_name, role, phone, date_of_birth, gender, address) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        email, 
        hashedPassword, 
        first_name, 
        last_name, 
        role || 'patient', 
        phone || null, 
        date_of_birth || null, 
        gender || null, 
        address || null
      ]
    );
    
    return result.insertId;
  }

  // Trouver un utilisateur par email
  static async findByEmail(email) {
    const [rows] = await db.execute(
      'SELECT * FROM users WHERE email = ?',
      [email]
    );
    return rows[0];
  }

  // Trouver un utilisateur par ID
  static async findById(id) {
    const [rows] = await db.execute(
      'SELECT id, email, first_name, last_name, role, phone, date_of_birth, gender, address, created_at FROM users WHERE id = ?',
      [id]
    );
    return rows[0];
  }

  // Vérifier le mot de passe
  static async verifyPassword(plainPassword, hashedPassword) {
    return await bcrypt.compare(plainPassword, hashedPassword);
  }

  // Obtenir tous les patients (pour les agents de santé)
  static async getAllPatients() {
    const [rows] = await db.execute(
      `SELECT id, email, first_name, last_name, phone, date_of_birth, gender, created_at 
       FROM users WHERE role = 'patient' ORDER BY last_name, first_name`
    );
    return rows;
  }

  // Mettre à jour un utilisateur
  static async update(id, userData) {
    const { first_name, last_name, phone, date_of_birth, gender, address } = userData;
    
    const [result] = await db.execute(
      `UPDATE users SET first_name = ?, last_name = ?, phone = ?, date_of_birth = ?, gender = ?, address = ? 
       WHERE id = ?`,
      [
        first_name, 
        last_name, 
        phone || null, 
        date_of_birth || null, 
        gender || null, 
        address || null, 
        id
      ]
    );
    
    return result.affectedRows > 0;
  }

  // Obtenir les statistiques utilisateurs (pour admin)
  static async getStats() {
    const [rows] = await db.execute(
      `SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN role = 'patient' THEN 1 ELSE 0 END) as patients,
        SUM(CASE WHEN role = 'health_agent' THEN 1 ELSE 0 END) as health_agents,
        SUM(CASE WHEN role = 'admin' THEN 1 ELSE 0 END) as admins
       FROM users`
    );
    return rows[0];
  }
}

export default User;

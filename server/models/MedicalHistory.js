import db from '../config/database.js';

class MedicalHistory {
  // Créer un nouvel enregistrement
  static async create(historyData) {
    const {
      user_id,
      type,
      title,
      description,
      date,
      doctor_name,
      facility,
      documents,
      created_by
    } = historyData;

    const documentsJson = documents ? JSON.stringify(documents) : null;

    const [result] = await db.execute(
      `INSERT INTO medical_history 
       (user_id, type, title, description, date, doctor_name, facility, documents, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [user_id, type, title, description, date, doctor_name, facility, documentsJson, created_by]
    );

    return result.insertId;
  }

  // Obtenir l'historique d'un patient
  static async getByUserId(userId) {
    const [rows] = await db.execute(
      `SELECT mh.*, 
              CONCAT(u.first_name, ' ', u.last_name) as created_by_name
       FROM medical_history mh
       LEFT JOIN users u ON mh.created_by = u.id
       WHERE mh.user_id = ?
       ORDER BY mh.date DESC, mh.created_at DESC`,
      [userId]
    );
    
    // Parser les documents JSON
    return rows.map(row => ({
      ...row,
      documents: row.documents ? JSON.parse(row.documents) : null
    }));
  }

  // Obtenir un enregistrement par ID
  static async findById(id) {
    const [rows] = await db.execute(
      `SELECT mh.*, 
              CONCAT(u.first_name, ' ', u.last_name) as created_by_name
       FROM medical_history mh
       LEFT JOIN users u ON mh.created_by = u.id
       WHERE mh.id = ?`,
      [id]
    );
    
    if (rows[0]) {
      rows[0].documents = rows[0].documents ? JSON.parse(rows[0].documents) : null;
    }
    
    return rows[0];
  }

  // Obtenir l'historique par type
  static async getByType(userId, type) {
    const [rows] = await db.execute(
      `SELECT mh.*, 
              CONCAT(u.first_name, ' ', u.last_name) as created_by_name
       FROM medical_history mh
       LEFT JOIN users u ON mh.created_by = u.id
       WHERE mh.user_id = ? AND mh.type = ?
       ORDER BY mh.date DESC`,
      [userId, type]
    );
    
    return rows.map(row => ({
      ...row,
      documents: row.documents ? JSON.parse(row.documents) : null
    }));
  }

  // Obtenir l'historique par période
  static async getByDateRange(userId, startDate, endDate) {
    const [rows] = await db.execute(
      `SELECT mh.*, 
              CONCAT(u.first_name, ' ', u.last_name) as created_by_name
       FROM medical_history mh
       LEFT JOIN users u ON mh.created_by = u.id
       WHERE mh.user_id = ? AND mh.date BETWEEN ? AND ?
       ORDER BY mh.date DESC`,
      [userId, startDate, endDate]
    );
    
    return rows.map(row => ({
      ...row,
      documents: row.documents ? JSON.parse(row.documents) : null
    }));
  }

  // Mettre à jour un enregistrement
  static async update(id, historyData) {
    const {
      type,
      title,
      description,
      date,
      doctor_name,
      facility,
      documents
    } = historyData;

    const documentsJson = documents ? JSON.stringify(documents) : null;

    const [result] = await db.execute(
      `UPDATE medical_history 
       SET type = ?, title = ?, description = ?, date = ?, 
           doctor_name = ?, facility = ?, documents = ?
       WHERE id = ?`,
      [type, title, description, date, doctor_name, facility, documentsJson, id]
    );

    return result.affectedRows > 0;
  }

  // Supprimer un enregistrement
  static async delete(id) {
    const [result] = await db.execute('DELETE FROM medical_history WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }

  // Obtenir les statistiques
  static async getStats(userId) {
    const [rows] = await db.execute(
      `SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN type = 'consultation' THEN 1 ELSE 0 END) as consultations,
        SUM(CASE WHEN type = 'prescription' THEN 1 ELSE 0 END) as prescriptions,
        SUM(CASE WHEN type = 'vaccination' THEN 1 ELSE 0 END) as vaccinations,
        SUM(CASE WHEN type = 'test' THEN 1 ELSE 0 END) as tests
       FROM medical_history
       WHERE user_id = ?`,
      [userId]
    );
    return rows[0];
  }
}

export default MedicalHistory;

import db from '../config/database.js';

class Symptom {
  // Créer un nouveau symptôme
  static async create(symptomData) {
    const {
      user_id,
      recorded_by,
      symptom_date,
      temperature,
      blood_pressure_systolic,
      blood_pressure_diastolic,
      blood_sugar,
      pain_level,
      pain_location,
      other_symptoms,
      comments
    } = symptomData;

    const [result] = await db.execute(
      `INSERT INTO symptoms 
       (user_id, recorded_by, symptom_date, temperature, blood_pressure_systolic, 
        blood_pressure_diastolic, blood_sugar, pain_level, pain_location, other_symptoms, comments)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [user_id, recorded_by, symptom_date, temperature, blood_pressure_systolic,
       blood_pressure_diastolic, blood_sugar, pain_level, pain_location, other_symptoms, comments]
    );

    return result.insertId;
  }

  // Obtenir les symptômes d'un patient
  static async getByUserId(userId, limit = 30) {
    const [rows] = await db.execute(
      `SELECT s.*, 
              CONCAT(u.first_name, ' ', u.last_name) as recorded_by_name
       FROM symptoms s
       LEFT JOIN users u ON s.recorded_by = u.id
       WHERE s.user_id = ?
       ORDER BY s.symptom_date DESC, s.created_at DESC
       LIMIT ?`,
      [userId, limit]
    );
    return rows;
  }

  // Obtenir un symptôme par ID
  static async findById(id) {
    const [rows] = await db.execute(
      `SELECT s.*, 
              CONCAT(u.first_name, ' ', u.last_name) as recorded_by_name
       FROM symptoms s
       LEFT JOIN users u ON s.recorded_by = u.id
       WHERE s.id = ?`,
      [id]
    );
    return rows[0];
  }

  // Obtenir les symptômes par période
  static async getByDateRange(userId, startDate, endDate) {
    const [rows] = await db.execute(
      `SELECT * FROM symptoms 
       WHERE user_id = ? AND symptom_date BETWEEN ? AND ?
       ORDER BY symptom_date DESC`,
      [userId, startDate, endDate]
    );
    return rows;
  }

  // Obtenir les derniers symptômes (pour détection de persistance)
  static async getRecentSymptoms(userId, days = 7) {
    const [rows] = await db.execute(
      `SELECT * FROM symptoms 
       WHERE user_id = ? AND symptom_date >= DATE_SUB(CURDATE(), INTERVAL ? DAY)
       ORDER BY symptom_date DESC`,
      [userId, days]
    );
    return rows;
  }

  // Obtenir les statistiques des symptômes
  static async getStats(userId, days = 30) {
    const [rows] = await db.execute(
      `SELECT 
        COUNT(*) as total_records,
        AVG(temperature) as avg_temperature,
        MAX(temperature) as max_temperature,
        AVG(blood_pressure_systolic) as avg_bp_systolic,
        AVG(blood_pressure_diastolic) as avg_bp_diastolic,
        AVG(blood_sugar) as avg_blood_sugar,
        AVG(pain_level) as avg_pain_level
       FROM symptoms
       WHERE user_id = ? AND symptom_date >= DATE_SUB(CURDATE(), INTERVAL ? DAY)`,
      [userId, days]
    );
    return rows[0];
  }

  // Mettre à jour un symptôme
  static async update(id, symptomData) {
    const {
      symptom_date,
      temperature,
      blood_pressure_systolic,
      blood_pressure_diastolic,
      blood_sugar,
      pain_level,
      pain_location,
      other_symptoms,
      comments
    } = symptomData;

    const [result] = await db.execute(
      `UPDATE symptoms 
       SET symptom_date = ?, temperature = ?, blood_pressure_systolic = ?, 
           blood_pressure_diastolic = ?, blood_sugar = ?, pain_level = ?, 
           pain_location = ?, other_symptoms = ?, comments = ?
       WHERE id = ?`,
      [symptom_date, temperature, blood_pressure_systolic, blood_pressure_diastolic,
       blood_sugar, pain_level, pain_location, other_symptoms, comments, id]
    );

    return result.affectedRows > 0;
  }

  // Supprimer un symptôme
  static async delete(id) {
    const [result] = await db.execute('DELETE FROM symptoms WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }
}

export default Symptom;

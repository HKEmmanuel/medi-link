import db from '../config/database.js';

class Alert {
  // Créer une nouvelle alerte
  static async create(alertData) {
    const {
      user_id,
      symptom_id,
      alert_type,
      severity,
      message
    } = alertData;

    const [result] = await db.execute(
      `INSERT INTO alerts (user_id, symptom_id, alert_type, severity, message)
       VALUES (?, ?, ?, ?, ?)`,
      [user_id, symptom_id, alert_type, severity, message]
    );

    return result.insertId;
  }

  // Obtenir les alertes d'un patient
  static async getByUserId(userId, status = null) {
    let query = `
      SELECT a.*, 
             CONCAT(u.first_name, ' ', u.last_name) as patient_name,
             CONCAT(ack.first_name, ' ', ack.last_name) as acknowledged_by_name
      FROM alerts a
      LEFT JOIN users u ON a.user_id = u.id
      LEFT JOIN users ack ON a.acknowledged_by = ack.id
      WHERE a.user_id = ?
    `;
    
    const params = [userId];
    
    if (status) {
      query += ' AND a.status = ?';
      params.push(status);
    }
    
    query += ' ORDER BY a.created_at DESC';
    
    const [rows] = await db.execute(query, params);
    return rows;
  }

  // Obtenir toutes les alertes actives (pour agents de santé)
  static async getActiveAlerts(limit = 50) {
    const [rows] = await db.execute(
      `SELECT a.*, 
              CONCAT(u.first_name, ' ', u.last_name) as patient_name,
              u.phone as patient_phone
       FROM alerts a
       LEFT JOIN users u ON a.user_id = u.id
       WHERE a.status = 'active'
       ORDER BY 
         CASE a.severity 
           WHEN 'high' THEN 1 
           WHEN 'medium' THEN 2 
           WHEN 'low' THEN 3 
         END,
         a.created_at DESC
       LIMIT ?`,
      [limit]
    );
    return rows;
  }

  // Obtenir une alerte par ID
  static async findById(id) {
    const [rows] = await db.execute(
      `SELECT a.*, 
              CONCAT(u.first_name, ' ', u.last_name) as patient_name
       FROM alerts a
       LEFT JOIN users u ON a.user_id = u.id
       WHERE a.id = ?`,
      [id]
    );
    return rows[0];
  }

  // Mettre à jour le statut d'une alerte
  static async updateStatus(id, status, acknowledgedBy = null) {
    const [result] = await db.execute(
      `UPDATE alerts 
       SET status = ?, 
           acknowledged_by = ?, 
           acknowledged_at = CASE WHEN ? = 'acknowledged' OR ? = 'resolved' THEN NOW() ELSE acknowledged_at END
       WHERE id = ?`,
      [status, acknowledgedBy, status, status, id]
    );

    return result.affectedRows > 0;
  }

  // Obtenir les statistiques des alertes
  static async getStats(userId = null) {
    let query = `
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) as active,
        SUM(CASE WHEN status = 'acknowledged' THEN 1 ELSE 0 END) as acknowledged,
        SUM(CASE WHEN status = 'resolved' THEN 1 ELSE 0 END) as resolved,
        SUM(CASE WHEN severity = 'high' THEN 1 ELSE 0 END) as high_severity,
        SUM(CASE WHEN severity = 'medium' THEN 1 ELSE 0 END) as medium_severity,
        SUM(CASE WHEN severity = 'low' THEN 1 ELSE 0 END) as low_severity
      FROM alerts
    `;
    
    const params = [];
    
    if (userId) {
      query += ' WHERE user_id = ?';
      params.push(userId);
    }
    
    const [rows] = await db.execute(query, params);
    return rows[0];
  }

  // Supprimer les anciennes alertes résolues
  static async cleanupOldAlerts(daysOld = 30) {
    const [result] = await db.execute(
      `DELETE FROM alerts 
       WHERE status = 'resolved' 
       AND updated_at < DATE_SUB(NOW(), INTERVAL ? DAY)`,
      [daysOld]
    );
    return result.affectedRows;
  }

  // Obtenir les alertes récentes pour le dashboard
  static async getRecentAlerts(userId, limit = 5) {
    const [rows] = await db.execute(
      `SELECT * FROM alerts 
       WHERE user_id = ? AND status IN ('active', 'acknowledged')
       ORDER BY created_at DESC
       LIMIT ?`,
      [userId, limit]
    );
    return rows;
  }
}

export default Alert;

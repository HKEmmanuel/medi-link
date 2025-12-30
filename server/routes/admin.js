import express from 'express';
import authMiddleware from '../middleware/auth.js';
import roleCheck from '../middleware/roleCheck.js';
import User from '../models/User.js';
import db from '../config/database.js';

const router = express.Router();

// Toutes les routes nécessitent l'authentification
router.use(authMiddleware);

// @route   GET /api/admin/stats
// @desc    Obtenir les statistiques globales du système
// @access  Private (Admin)
router.get('/stats', roleCheck('admin'), async (req, res) => {
  try {
    // Statistiques utilisateurs
    const userStats = await User.getStats();

    // Statistiques des symptômes
    const [symptomStats] = await db.execute(`
      SELECT 
        COUNT(*) as total_symptoms,
        COUNT(DISTINCT user_id) as patients_with_symptoms,
        DATE(MAX(created_at)) as last_symptom_date
      FROM symptoms
    `);

    // Statistiques des alertes
    const [alertStats] = await db.execute(`
      SELECT 
        COUNT(*) as total_alerts,
        SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) as active_alerts,
        SUM(CASE WHEN severity = 'high' THEN 1 ELSE 0 END) as high_severity_alerts,
        SUM(CASE WHEN severity = 'medium' THEN 1 ELSE 0 END) as medium_severity_alerts
      FROM alerts
    `);

    // Statistiques de l'historique médical
    const [historyStats] = await db.execute(`
      SELECT 
        COUNT(*) as total_records,
        SUM(CASE WHEN type = 'consultation' THEN 1 ELSE 0 END) as consultations,
        SUM(CASE WHEN type = 'prescription' THEN 1 ELSE 0 END) as prescriptions,
        SUM(CASE WHEN type = 'vaccination' THEN 1 ELSE 0 END) as vaccinations
      FROM medical_history
    `);

    // Activité récente (derniers 7 jours)
    const [recentActivity] = await db.execute(`
      SELECT 
        DATE(created_at) as date,
        COUNT(*) as count
      FROM symptoms
      WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
      GROUP BY DATE(created_at)
      ORDER BY date DESC
    `);

    res.json({
      success: true,
      stats: {
        users: userStats,
        symptoms: symptomStats[0],
        alerts: alertStats[0],
        history: historyStats[0],
        recentActivity
      }
    });
  } catch (error) {
    console.error('Erreur lors de la récupération des statistiques:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
});

// @route   GET /api/admin/users
// @desc    Obtenir la liste de tous les utilisateurs
// @access  Private (Admin, Health Agent)
router.get('/users', roleCheck('admin', 'health_agent'), async (req, res) => {
  try {
    const { role, search, limit = 50, offset = 0 } = req.query;

    let query = `
      SELECT id, email, first_name, last_name, role, phone, date_of_birth, gender, created_at
      FROM users
      WHERE 1=1
    `;
    const params = [];

    if (role) {
      query += ' AND role = ?';
      params.push(role);
    }

    if (search) {
      query += ' AND (first_name LIKE ? OR last_name LIKE ? OR email LIKE ?)';
      const searchTerm = `%${search}%`;
      params.push(searchTerm, searchTerm, searchTerm);
    }

    query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));

    const [users] = await db.execute(query, params);

    // Compter le total
    let countQuery = 'SELECT COUNT(*) as total FROM users WHERE 1=1';
    const countParams = [];

    if (role) {
      countQuery += ' AND role = ?';
      countParams.push(role);
    }

    if (search) {
      countQuery += ' AND (first_name LIKE ? OR last_name LIKE ? OR email LIKE ?)';
      const searchTerm = `%${search}%`;
      countParams.push(searchTerm, searchTerm, searchTerm);
    }

    const [countResult] = await db.execute(countQuery, countParams);

    res.json({
      success: true,
      users,
      total: countResult[0].total,
      limit: parseInt(limit),
      offset: parseInt(offset)
    });
  } catch (error) {
    console.error('Erreur lors de la récupération des utilisateurs:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
});

// @route   GET /api/admin/users/:id
// @desc    Obtenir les détails d'un utilisateur
// @access  Private (Admin, Health Agent)
router.get('/users/:id', roleCheck('admin', 'health_agent'), async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Utilisateur non trouvé'
      });
    }

    // Statistiques de l'utilisateur
    const [symptomCount] = await db.execute(
      'SELECT COUNT(*) as count FROM symptoms WHERE user_id = ?',
      [req.params.id]
    );

    const [alertCount] = await db.execute(
      'SELECT COUNT(*) as count FROM alerts WHERE user_id = ? AND status = "active"',
      [req.params.id]
    );

    const [historyCount] = await db.execute(
      'SELECT COUNT(*) as count FROM medical_history WHERE user_id = ?',
      [req.params.id]
    );

    res.json({
      success: true,
      user,
      stats: {
        symptoms: symptomCount[0].count,
        activeAlerts: alertCount[0].count,
        medicalRecords: historyCount[0].count
      }
    });
  } catch (error) {
    console.error('Erreur lors de la récupération de l\'utilisateur:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
});

// @route   DELETE /api/admin/users/:id
// @desc    Supprimer un utilisateur
// @access  Private (Admin)
router.delete('/users/:id', roleCheck('admin'), async (req, res) => {
  try {
    // Ne pas permettre la suppression de son propre compte
    if (parseInt(req.params.id) === req.user.id) {
      return res.status(400).json({
        success: false,
        message: 'Vous ne pouvez pas supprimer votre propre compte'
      });
    }

    const [result] = await db.execute('DELETE FROM users WHERE id = ?', [req.params.id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Utilisateur non trouvé'
      });
    }

    res.json({
      success: true,
      message: 'Utilisateur supprimé avec succès'
    });
  } catch (error) {
    console.error('Erreur lors de la suppression de l\'utilisateur:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
});

// @route   GET /api/admin/alerts/critical
// @desc    Obtenir les alertes critiques
// @access  Private (Admin, Health Agent)
router.get('/alerts/critical', roleCheck('admin', 'health_agent'), async (req, res) => {
  try {
    const [alerts] = await db.execute(`
      SELECT 
        a.*,
        CONCAT(u.first_name, ' ', u.last_name) as patient_name,
        u.email as patient_email,
        u.phone as patient_phone
      FROM alerts a
      LEFT JOIN users u ON a.user_id = u.id
      WHERE a.status = 'active' AND a.severity = 'high'
      ORDER BY a.created_at DESC
      LIMIT 20
    `);

    res.json({
      success: true,
      alerts
    });
  } catch (error) {
    console.error('Erreur lors de la récupération des alertes critiques:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
});

export default router;

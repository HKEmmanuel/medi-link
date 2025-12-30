import express from 'express';
import Alert from '../models/Alert.js';
import authMiddleware from '../middleware/auth.js';
import roleCheck from '../middleware/roleCheck.js';
import AlertService from '../services/alertService.js';

const router = express.Router();

// Toutes les routes nécessitent l'authentification
router.use(authMiddleware);

// @route   GET /api/alerts
// @desc    Obtenir les alertes
// @access  Private
router.get('/', async (req, res) => {
  try {
    const { status } = req.query;
    let alerts;

    if (req.user.role === 'patient') {
      // Les patients voient leurs propres alertes
      alerts = await Alert.getByUserId(req.user.id, status);
    } else if (req.user.role === 'health_agent' || req.user.role === 'admin') {
      // Les agents de santé voient toutes les alertes actives
      if (req.query.user_id) {
        alerts = await Alert.getByUserId(req.query.user_id, status);
      } else {
        alerts = await Alert.getActiveAlerts();
      }
    }

    res.json({
      success: true,
      count: alerts.length,
      alerts
    });
  } catch (error) {
    console.error('Erreur lors de la récupération des alertes:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Erreur serveur' 
    });
  }
});

// @route   GET /api/alerts/stats
// @desc    Obtenir les statistiques des alertes
// @access  Private
router.get('/stats', async (req, res) => {
  try {
    const userId = req.user.role === 'patient' ? req.user.id : req.query.user_id;
    const stats = await Alert.getStats(userId);

    res.json({
      success: true,
      stats
    });
  } catch (error) {
    console.error('Erreur lors de la récupération des statistiques:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Erreur serveur' 
    });
  }
});

// @route   GET /api/alerts/risk-level
// @desc    Obtenir le niveau de risque global
// @access  Private
router.get('/risk-level', async (req, res) => {
  try {
    const userId = req.user.role === 'patient' ? req.user.id : req.query.user_id;
    
    if (!userId) {
      return res.status(400).json({ 
        success: false, 
        message: 'ID utilisateur requis' 
      });
    }

    const riskLevel = await AlertService.getRiskLevel(userId);

    res.json({
      success: true,
      risk_level: riskLevel
    });
  } catch (error) {
    console.error('Erreur lors du calcul du niveau de risque:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Erreur serveur' 
    });
  }
});

// @route   GET /api/alerts/:id
// @desc    Obtenir une alerte spécifique
// @access  Private
router.get('/:id', async (req, res) => {
  try {
    const alert = await Alert.findById(req.params.id);
    
    if (!alert) {
      return res.status(404).json({ 
        success: false, 
        message: 'Alerte non trouvée' 
      });
    }

    // Vérifier l'accès
    if (req.user.role === 'patient' && alert.user_id !== req.user.id) {
      return res.status(403).json({ 
        success: false, 
        message: 'Accès refusé' 
      });
    }

    res.json({
      success: true,
      alert
    });
  } catch (error) {
    console.error('Erreur lors de la récupération de l\'alerte:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Erreur serveur' 
    });
  }
});

// @route   PATCH /api/alerts/:id/status
// @desc    Mettre à jour le statut d'une alerte
// @access  Private (Health Agent ou Admin)
router.patch('/:id/status', roleCheck('health_agent', 'admin'), async (req, res) => {
  try {
    const { status } = req.body;

    if (!['active', 'acknowledged', 'resolved'].includes(status)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Statut invalide' 
      });
    }

    const updated = await Alert.updateStatus(req.params.id, status, req.user.id);
    
    if (!updated) {
      return res.status(404).json({ 
        success: false, 
        message: 'Alerte non trouvée' 
      });
    }

    const alert = await Alert.findById(req.params.id);

    res.json({
      success: true,
      message: 'Statut mis à jour avec succès',
      alert
    });
  } catch (error) {
    console.error('Erreur lors de la mise à jour du statut:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Erreur serveur' 
    });
  }
});

export default router;

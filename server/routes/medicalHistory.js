import express from 'express';
import { body, validationResult } from 'express-validator';
import MedicalHistory from '../models/MedicalHistory.js';
import authMiddleware from '../middleware/auth.js';
import roleCheck from '../middleware/roleCheck.js';

const router = express.Router();

// Toutes les routes nécessitent l'authentification
router.use(authMiddleware);

// Validation pour la création d'historique médical
const historyValidation = [
  body('type').isIn(['consultation', 'prescription', 'vaccination', 'test', 'other']).withMessage('Type invalide'),
  body('title').notEmpty().withMessage('Le titre est requis'),
  body('date').isDate().withMessage('Date invalide')
];

// @route   POST /api/medical-history
// @desc    Créer un nouvel enregistrement médical
// @access  Private (Patient, Health Agent, Admin)
router.post('/', roleCheck('patient', 'health_agent', 'admin'), historyValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        success: false, 
        errors: errors.array() 
      });
    }

    let {
      user_id,
      type,
      title,
      description,
      date,
      doctor_name,
      facility,
      documents
    } = req.body;

    console.log('Création historique médical:', { user_role: req.user.role, body_user_id: user_id, req_body: req.body });

    // Si c'est un patient, on force son ID
    if (req.user.role === 'patient') {
      user_id = req.user.id;
    }

    if (!user_id) {
      return res.status(400).json({ 
        success: false, 
        message: 'L\'ID du patient est requis' 
      });
    }

    const historyId = await MedicalHistory.create({
      user_id,
      type,
      title,
      description,
      date,
      doctor_name,
      facility,
      documents,
      created_by: req.user.id
    });

    const history = await MedicalHistory.findById(historyId);

    res.status(201).json({
      success: true,
      message: 'Enregistrement médical créé avec succès',
      history
    });
  } catch (error) {
    console.error('Erreur lors de la création de l\'historique:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Erreur serveur' 
    });
  }
});

// @route   GET /api/medical-history
// @desc    Obtenir l'historique médical
// @access  Private
router.get('/', async (req, res) => {
  try {
    const userId = req.user.role === 'patient' ? req.user.id : req.query.user_id;
    
    if (!userId) {
      return res.status(400).json({ 
        success: false, 
        message: 'ID utilisateur requis' 
      });
    }

    const history = await MedicalHistory.getByUserId(userId);

    res.json({
      success: true,
      count: history.length,
      history
    });
  } catch (error) {
    console.error('Erreur lors de la récupération de l\'historique:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Erreur serveur' 
    });
  }
});

// @route   GET /api/medical-history/type/:type
// @desc    Obtenir l'historique par type
// @access  Private
router.get('/type/:type', async (req, res) => {
  try {
    const userId = req.user.role === 'patient' ? req.user.id : req.query.user_id;
    
    if (!userId) {
      return res.status(400).json({ 
        success: false, 
        message: 'ID utilisateur requis' 
      });
    }

    const history = await MedicalHistory.getByType(userId, req.params.type);

    res.json({
      success: true,
      count: history.length,
      history
    });
  } catch (error) {
    console.error('Erreur lors de la récupération de l\'historique:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Erreur serveur' 
    });
  }
});

// @route   GET /api/medical-history/stats
// @desc    Obtenir les statistiques de l'historique médical
// @access  Private
router.get('/stats', async (req, res) => {
  try {
    const userId = req.user.role === 'patient' ? req.user.id : req.query.user_id;
    
    if (!userId) {
      return res.status(400).json({ 
        success: false, 
        message: 'ID utilisateur requis' 
      });
    }

    const stats = await MedicalHistory.getStats(userId);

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

// @route   GET /api/medical-history/:id
// @desc    Obtenir un enregistrement spécifique
// @access  Private
router.get('/:id', async (req, res) => {
  try {
    const history = await MedicalHistory.findById(req.params.id);
    
    if (!history) {
      return res.status(404).json({ 
        success: false, 
        message: 'Enregistrement non trouvé' 
      });
    }

    // Vérifier l'accès
    if (req.user.role === 'patient' && history.user_id !== req.user.id) {
      return res.status(403).json({ 
        success: false, 
        message: 'Accès refusé' 
      });
    }

    res.json({
      success: true,
      history
    });
  } catch (error) {
    console.error('Erreur lors de la récupération de l\'enregistrement:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Erreur serveur' 
    });
  }
});

// @route   PUT /api/medical-history/:id
// @desc    Mettre à jour un enregistrement
// @access  Private (Health Agent ou Admin)
router.put('/:id', roleCheck('health_agent', 'admin'), historyValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        success: false, 
        errors: errors.array() 
      });
    }

    const updated = await MedicalHistory.update(req.params.id, req.body);
    
    if (!updated) {
      return res.status(404).json({ 
        success: false, 
        message: 'Enregistrement non trouvé' 
      });
    }

    const history = await MedicalHistory.findById(req.params.id);

    res.json({
      success: true,
      message: 'Enregistrement mis à jour avec succès',
      history
    });
  } catch (error) {
    console.error('Erreur lors de la mise à jour:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Erreur serveur' 
    });
  }
});

// @route   DELETE /api/medical-history/:id
// @desc    Supprimer un enregistrement
// @access  Private (Admin)
router.delete('/:id', roleCheck('admin'), async (req, res) => {
  try {
    const deleted = await MedicalHistory.delete(req.params.id);
    
    if (!deleted) {
      return res.status(404).json({ 
        success: false, 
        message: 'Enregistrement non trouvé' 
      });
    }

    res.json({
      success: true,
      message: 'Enregistrement supprimé avec succès'
    });
  } catch (error) {
    console.error('Erreur lors de la suppression:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Erreur serveur' 
    });
  }
});

export default router;

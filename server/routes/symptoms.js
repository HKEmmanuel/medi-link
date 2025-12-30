import express from 'express';
import { body, validationResult } from 'express-validator';
import Symptom from '../models/Symptom.js';
import authMiddleware from '../middleware/auth.js';
import roleCheck from '../middleware/roleCheck.js';
import AlertService from '../services/alertService.js';

const router = express.Router();

// Toutes les routes nécessitent l'authentification
router.use(authMiddleware);

// Validation pour la création de symptômes
const symptomValidation = [
  body('symptom_date').isDate().withMessage('Date invalide'),
  body('temperature').optional().isFloat({ min: 35, max: 45 }).withMessage('Température invalide'),
  body('blood_pressure_systolic').optional().isInt({ min: 50, max: 250 }).withMessage('Tension systolique invalide'),
  body('blood_pressure_diastolic').optional().isInt({ min: 30, max: 150 }).withMessage('Tension diastolique invalide'),
  body('blood_sugar').optional().isFloat({ min: 20, max: 600 }).withMessage('Glycémie invalide'),
  body('pain_level').optional().isInt({ min: 0, max: 10 }).withMessage('Niveau de douleur invalide (0-10)')
];

// @route   POST /api/symptoms
// @desc    Créer un nouveau symptôme
// @access  Private (Patient ou Health Agent)
router.post('/', symptomValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        success: false, 
        errors: errors.array() 
      });
    }

    const {
      user_id,
      symptom_date,
      temperature,
      blood_pressure_systolic,
      blood_pressure_diastolic,
      blood_sugar,
      pain_level,
      pain_location,
      other_symptoms,
      comments
    } = req.body;

    // Déterminer l'ID du patient
    let patientId = user_id;
    
    // Si c'est un patient qui enregistre ses propres symptômes
    if (req.user.role === 'patient') {
      patientId = req.user.id;
    }
    
    // Si c'est un agent de santé, il peut enregistrer pour un patient spécifique
    if (req.user.role === 'health_agent' || req.user.role === 'admin') {
      if (!user_id) {
        return res.status(400).json({ 
          success: false, 
          message: 'L\'ID du patient est requis' 
        });
      }
      patientId = user_id;
    }

    // Créer le symptôme
    const symptomId = await Symptom.create({
      user_id: patientId,
      recorded_by: req.user.id,
      symptom_date,
      temperature,
      blood_pressure_systolic,
      blood_pressure_diastolic,
      blood_sugar,
      pain_level,
      pain_location,
      other_symptoms,
      comments
    });

    // Analyser les symptômes et créer des alertes si nécessaire
    await AlertService.analyzeSymptoms(symptomId, patientId);

    // Récupérer le symptôme créé
    const symptom = await Symptom.findById(symptomId);

    res.status(201).json({
      success: true,
      message: 'Symptôme enregistré avec succès',
      symptom
    });
  } catch (error) {
    console.error('Erreur lors de la création du symptôme:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Erreur serveur' 
    });
  }
});

// @route   GET /api/symptoms
// @desc    Obtenir les symptômes de l'utilisateur connecté
// @access  Private
router.get('/', async (req, res) => {
  try {
    const { limit = 30 } = req.query;
    
    // Les patients ne peuvent voir que leurs propres symptômes
    const userId = req.user.role === 'patient' ? req.user.id : req.query.user_id;
    
    if (!userId) {
      return res.status(400).json({ 
        success: false, 
        message: 'ID utilisateur requis' 
      });
    }

    const symptoms = await Symptom.getByUserId(userId, parseInt(limit));

    res.json({
      success: true,
      count: symptoms.length,
      symptoms
    });
  } catch (error) {
    console.error('Erreur lors de la récupération des symptômes:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Erreur serveur' 
    });
  }
});

// @route   GET /api/symptoms/stats
// @desc    Obtenir les statistiques des symptômes
// @access  Private
router.get('/stats', async (req, res) => {
  try {
    const { days = 30 } = req.query;
    const userId = req.user.role === 'patient' ? req.user.id : req.query.user_id;
    
    if (!userId) {
      return res.status(400).json({ 
        success: false, 
        message: 'ID utilisateur requis' 
      });
    }

    const stats = await Symptom.getStats(userId, parseInt(days));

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

// @route   GET /api/symptoms/:id
// @desc    Obtenir un symptôme spécifique
// @access  Private
router.get('/:id', async (req, res) => {
  try {
    const symptom = await Symptom.findById(req.params.id);
    
    if (!symptom) {
      return res.status(404).json({ 
        success: false, 
        message: 'Symptôme non trouvé' 
      });
    }

    // Vérifier que l'utilisateur a accès à ce symptôme
    if (req.user.role === 'patient' && symptom.user_id !== req.user.id) {
      return res.status(403).json({ 
        success: false, 
        message: 'Accès refusé' 
      });
    }

    res.json({
      success: true,
      symptom
    });
  } catch (error) {
    console.error('Erreur lors de la récupération du symptôme:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Erreur serveur' 
    });
  }
});

// @route   DELETE /api/symptoms/:id
// @desc    Supprimer un symptôme
// @access  Private (Admin ou Health Agent)
router.delete('/:id', roleCheck('admin', 'health_agent'), async (req, res) => {
  try {
    const deleted = await Symptom.delete(req.params.id);
    
    if (!deleted) {
      return res.status(404).json({ 
        success: false, 
        message: 'Symptôme non trouvé' 
      });
    }

    res.json({
      success: true,
      message: 'Symptôme supprimé avec succès'
    });
  } catch (error) {
    console.error('Erreur lors de la suppression du symptôme:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Erreur serveur' 
    });
  }
});

export default router;

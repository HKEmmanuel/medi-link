import express from 'express';
import { body, validationResult } from 'express-validator';
import Message from '../models/Message.js';
import User from '../models/User.js';
import authMiddleware from '../middleware/auth.js';

const router = express.Router();

// Toutes les routes nécessitent l'authentification
router.use(authMiddleware);

// @route   POST /api/messages
// @desc    Envoyer un message
// @access  Private
router.post('/', [
  body('receiver_id').isInt().withMessage('ID du destinataire invalide'),
  body('content').notEmpty().withMessage('Le message ne peut pas être vide')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { receiver_id, content } = req.body;

    // Vérifier si le destinataire existe
    const receiver = await User.findById(receiver_id);
    if (!receiver) {
      return res.status(404).json({ success: false, message: 'Destinataire non trouvé' });
    }

    const messageId = await Message.create(req.user.id, receiver_id, content);

    res.status(201).json({
      success: true,
      message: 'Message envoyé',
      data: {
        id: messageId,
        sender_id: req.user.id,
        receiver_id,
        content,
        created_at: new Date()
      }
    });
  } catch (error) {
    console.error('Erreur lors de l\'envoi du message:', error);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

// @route   GET /api/messages/conversations
// @desc    Obtenir la liste des conversations
// @access  Private
router.get('/conversations', async (req, res) => {
  try {
    const conversations = await Message.getRecentConversations(req.user.id);
    res.json({ success: true, conversations });
  } catch (error) {
    console.error('Erreur lors de la récupération des conversations:', error);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

// @route   GET /api/messages/unread
// @desc    Obtenir le nombre de messages non lus
// @access  Private
router.get('/unread', async (req, res) => {
  try {
    const count = await Message.getUnreadCount(req.user.id);
    res.json({ success: true, count });
  } catch (error) {
    console.error('Erreur lors du comptage des messages non lus:', error);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

// @route   GET /api/messages/:otherUserId
// @desc    Obtenir l'historique de conversation avec un utilisateur
// @access  Private
router.get('/:otherUserId', async (req, res) => {
  try {
    const messages = await Message.getConversation(req.user.id, req.params.otherUserId);
    res.json({ success: true, messages });
  } catch (error) {
    console.error('Erreur lors de la récupération des messages:', error);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

// @route   PUT /api/messages/read/:otherUserId
// @desc    Marquer une conversation comme lue
// @access  Private
router.put('/read/:otherUserId', async (req, res) => {
  try {
    await Message.markConversationAsRead(req.user.id, req.params.otherUserId);
    res.json({ success: true, message: 'Conversation marquée comme lue' });
  } catch (error) {
    console.error('Erreur lors de la mise à jour des messages:', error);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

export default router;

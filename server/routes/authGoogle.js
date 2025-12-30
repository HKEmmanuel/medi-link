import express from 'express';
import { OAuth2Client } from 'google-auth-library';
import jwt from 'jsonwebtoken';
import db from '../config/database.js';

const router = express.Router();
const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

router.post('/google', async (req, res) => {
  const { token } = req.body;

  try {
    // 1. Vérifier le token Google
    const ticket = await client.verifyIdToken({
      idToken: token,
      audience: process.env.GOOGLE_CLIENT_ID
    });
    const payload = ticket.getPayload();
    const { email, sub: googleId, given_name, family_name } = payload;

    // 2. Chercher l'utilisateur dans la DB
    const [users] = await db.query(
      'SELECT * FROM users WHERE google_id = ? OR email = ?', 
      [googleId, email]
    );

    let user = users[0];

    if (user) {
      // Utilisateur existant
      // Si pas de google_id, on le met à jour (fusion de compte)
      if (!user.google_id) {
        await db.query('UPDATE users SET google_id = ? WHERE id = ?', [googleId, user.id]);
      }
    } else {
      // Nouvel utilisateur
      const [result] = await db.query(
        'INSERT INTO users (first_name, last_name, email, role, google_id, password) VALUES (?, ?, ?, ?, ?, NULL)',
        [given_name, family_name || '', email, 'patient', googleId]
      );
      const [newUser] = await db.query('SELECT * FROM users WHERE id = ?', [result.insertId]);
      user = newUser[0];
    }

    // 3. Générer le JWT
    const appToken = jwt.sign(
      { 
        user: { 
          id: user.id, 
          role: user.role,
          first_name: user.first_name,
          last_name: user.last_name
        } 
      },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({ token: appToken });

  } catch (error) {
    console.error('Erreur Google Auth:', error);
    res.status(401).json({ message: 'Authentification Google échouée' });
  }
});

export default router;

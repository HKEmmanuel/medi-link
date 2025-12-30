import db from '../config/database.js';

class Message {
  // Créer un nouveau message
  static async create(senderId, receiverId, content) {
    const [result] = await db.execute(
      'INSERT INTO messages (sender_id, receiver_id, content) VALUES (?, ?, ?)',
      [senderId, receiverId, content]
    );
    return result.insertId;
  }

  // Obtenir une conversation entre deux utilisateurs
  static async getConversation(userId1, userId2) {
    const [rows] = await db.execute(
      `SELECT m.*, 
              s.first_name as sender_name, s.last_name as sender_last_name,
              r.first_name as receiver_name, r.last_name as receiver_last_name
       FROM messages m
       JOIN users s ON m.sender_id = s.id
       JOIN users r ON m.receiver_id = r.id
       WHERE (m.sender_id = ? AND m.receiver_id = ?) 
          OR (m.sender_id = ? AND m.receiver_id = ?)
       ORDER BY m.created_at ASC`,
      [userId1, userId2, userId2, userId1]
    );
    return rows;
  }

  // Obtenir la liste des conversations récentes pour un utilisateur
  static async getRecentConversations(userId) {
    // Cette requête complexe récupère le dernier message de chaque conversation
    const [rows] = await db.execute(
      `SELECT 
          u.id as other_user_id,
          u.first_name,
          u.last_name,
          u.role,
          m.content as last_message,
          m.created_at as last_message_date,
          m.is_read,
          m.sender_id
       FROM users u
       JOIN (
          SELECT 
            CASE 
              WHEN sender_id = ? THEN receiver_id 
              ELSE sender_id 
            END as contact_id,
            MAX(id) as last_message_id
          FROM messages
          WHERE sender_id = ? OR receiver_id = ?
          GROUP BY contact_id
       ) latest ON u.id = latest.contact_id
       JOIN messages m ON latest.last_message_id = m.id
       ORDER BY m.created_at DESC`,
      [userId, userId, userId]
    );
    return rows;
  }

  // Compter les messages non lus
  static async getUnreadCount(userId) {
    const [rows] = await db.execute(
      'SELECT COUNT(*) as count FROM messages WHERE receiver_id = ? AND is_read = FALSE',
      [userId]
    );
    return rows[0].count;
  }

  // Marquer les messages d'une conversation comme lus
  static async markConversationAsRead(userId, otherUserId) {
    const [result] = await db.execute(
      'UPDATE messages SET is_read = TRUE WHERE receiver_id = ? AND sender_id = ? AND is_read = FALSE',
      [userId, otherUserId]
    );
    return result.affectedRows;
  }
}

export default Message;

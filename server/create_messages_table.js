import db from './config/database.js';

const createMessagesTable = async () => {
  try {
    console.log('Création de la table messages...');
    
    await db.execute(`
      CREATE TABLE IF NOT EXISTS messages (
        id INT AUTO_INCREMENT PRIMARY KEY,
        sender_id INT NOT NULL,
        receiver_id INT NOT NULL,
        content TEXT NOT NULL,
        is_read BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (receiver_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);

    console.log('✅ Table messages créée avec succès !');
    process.exit(0);
  } catch (error) {
    console.error('❌ Erreur lors de la création de la table:', error);
    process.exit(1);
  }
};

createMessagesTable();

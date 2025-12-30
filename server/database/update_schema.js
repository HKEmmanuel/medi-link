import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Charger les variables d'environnement
dotenv.config({ path: path.join(__dirname, '../.env') });

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'sante',
  multipleStatements: true
};

async function updateSchema() {
  let connection;
  try {
    console.log('Connexion à la base de données...');
    connection = await mysql.createConnection(dbConfig);
    console.log('Connecté !');

    const queries = [
      "ALTER TABLE users ADD COLUMN google_id VARCHAR(255) UNIQUE DEFAULT NULL;",
      "ALTER TABLE users MODIFY COLUMN password VARCHAR(255) NULL;"
    ];

    for (const query of queries) {
      try {
        await connection.query(query);
        console.log(`Exécuté: ${query}`);
      } catch (err) {
        if (err.code === 'ER_DUP_FIELDNAME') {
          console.log(`Déjà fait: ${query}`);
        } else {
          console.error(`Erreur sur: ${query}`, err.message);
        }
      }
    }

    console.log('Mise à jour terminée avec succès !');
  } catch (error) {
    console.error('Erreur critique:', error);
  } finally {
    if (connection) await connection.end();
  }
}

updateSchema();

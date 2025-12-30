import mysql from 'mysql2';
import dotenv from 'dotenv';

dotenv.config();

// Création du pool de connexions
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'medilink',
  port: process.env.DB_PORT || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0
});

// Promisify pour utiliser async/await
const promisePool = pool.promise();

// Test de connexion
pool.getConnection((err, connection) => {
  if (err) {
    console.error('❌ Erreur de connexion à la base de données:', err.message);
    if (err.code === 'PROTOCOL_CONNECTION_LOST') {
      console.error('La connexion à la base de données a été perdue.');
    }
    if (err.code === 'ER_CON_COUNT_ERROR') {
      console.error('La base de données a trop de connexions.');
    }
    if (err.code === 'ECONNREFUSED') {
      console.error('La connexion à la base de données a été refusée.');
    }
  } else {
    console.log('✅ Connexion à MySQL réussie!');
    connection.release();
  }
});

export default promisePool;

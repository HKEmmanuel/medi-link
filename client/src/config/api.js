import axios from 'axios';

// Configuration de base
const api = axios.create({
  baseURL: '/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Intercepteur de requête pour ajouter le token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Intercepteur de réponse pour gérer les erreurs
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      // Erreur de réponse du serveur
      if (error.response.status === 401) {
        // Token expiré ou invalide
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
      }
      
      // Retourner le message d'erreur du serveur
      return Promise.reject(error.response.data);
    } else if (error.request) {
      // Pas de réponse du serveur
      return Promise.reject({
        success: false,
        message: 'Impossible de contacter le serveur. Vérifiez votre connexion.'
      });
    } else {
      // Erreur lors de la configuration de la requête
      return Promise.reject({
        success: false,
        message: 'Une erreur est survenue.'
      });
    }
  }
);

export default api;

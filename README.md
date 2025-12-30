# MEDI-LINK

Application web de suivi de santé communautaire permettant aux patients et agents de santé de surveiller l'évolution des symptômes et prévenir les risques médicaux.

## 🎯 Fonctionnalités

- ✅ **Authentification** : Inscription et connexion avec rôles (patient, agent de santé, administrateur)
- 📊 **Tableau de bord** : Statistiques et graphiques d'évolution des symptômes
- 🩺 **Saisie des symptômes** : Formulaire complet (fièvre, tension, glycémie, douleur, commentaires)
- ⚠️ **Système d'alertes automatiques** : Détection basée sur des règles prédéfinies
- 📋 **Historique médical** : Consultations, ordonnances, vaccinations
- 🎨 **Interface responsive** : Optimisée pour mobile, tablette et desktop
- 🌐 **Faible connectivité** : Architecture légère et optimisée

## 🛠️ Technologies

### Frontend
- React 18
- Vite
- React Router DOM
- Axios
- Recharts (graphiques)
- Date-fns

### Backend
- Node.js
- Express
- MySQL
- JWT (authentification)
- Bcrypt (hashage des mots de passe)

## 📦 Installation

### Prérequis
- Node.js (v16 ou supérieur)
- MySQL (v8 ou supérieur)
- npm ou yarn

### 1. Cloner le projet
```bash
cd sante
```

### 2. Installer les dépendances
```bash
npm run install-all
```

Ou manuellement :
```bash
# Dépendances racine
npm install

# Dépendances backend
cd server
npm install

# Dépendances frontend
cd ../client
npm install
```

### 3. Configuration de la base de données

1. Créer la base de données MySQL :
```bash
mysql -u root -p
```

2. Exécuter le schéma :
```sql
source server/database/schema.sql
```

Ou via MySQL Workbench, importer le fichier `server/database/schema.sql`

### 4. Configuration des variables d'environnement

Créer un fichier `.env` dans le dossier `server` :
```bash
cd server
cp .env.example .env
```

Modifier le fichier `.env` avec vos paramètres :
```env
PORT=5000
NODE_ENV=development

DB_HOST=localhost
DB_USER=root
DB_PASSWORD=votre_mot_de_passe
DB_NAME=medilink
DB_PORT=3306

JWT_SECRET=votre_secret_jwt_tres_securise
JWT_EXPIRE=7d

CLIENT_URL=http://localhost:5173
```

## 🚀 Démarrage

### Développement (client + serveur)
```bash
npm run dev
```

Ou séparément :

**Backend** (port 5000) :
```bash
cd server
npm run dev
```

**Frontend** (port 5173) :
```bash
cd client
npm run dev
```

### Accès à l'application
- Frontend : http://localhost:5173
- Backend API : http://localhost:5000

### Compte de test
- **Email** : admin@medilink.com
- **Mot de passe** : admin123
- **Rôle** : Administrateur

## 📁 Structure du projet

```
sante/
├── client/                 # Frontend React
│   ├── src/
│   │   ├── components/    # Composants réutilisables
│   │   ├── context/       # Contextes React (Auth)
│   │   ├── pages/         # Pages de l'application
│   │   ├── config/        # Configuration (API)
│   │   ├── utils/         # Utilitaires
│   │   ├── App.jsx        # Composant racine
│   │   ├── main.jsx       # Point d'entrée
│   │   └── index.css      # Styles globaux
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
├── server/                # Backend Node.js
│   ├── config/           # Configuration DB
│   ├── database/         # Schéma SQL
│   ├── middleware/       # Middlewares (auth, roles)
│   ├── models/           # Modèles de données
│   ├── routes/           # Routes API
│   ├── services/         # Services (alertes)
│   ├── server.js         # Point d'entrée
│   ├── .env.example
│   └── package.json
│
├── package.json          # Scripts racine
└── README.md
```

## 🔐 Système d'authentification

L'application utilise JWT (JSON Web Tokens) pour l'authentification :

1. L'utilisateur s'inscrit ou se connecte
2. Le serveur génère un token JWT
3. Le token est stocké dans localStorage
4. Chaque requête API inclut le token dans les headers
5. Le serveur vérifie le token pour chaque route protégée

## ⚠️ Système d'alertes

Les alertes sont générées automatiquement selon les règles suivantes :

### Fièvre
- **Rouge** : > 38.5°C
- **Jaune** : 37.5 - 38.5°C

### Tension artérielle
- **Rouge** : Systolique > 140 ou < 90 mmHg
- **Jaune** : Systolique 130-140 ou 90-100 mmHg

### Glycémie
- **Rouge** : > 180 ou < 70 mg/dL
- **Jaune** : 140-180 mg/dL

### Symptômes persistants
- **Rouge** : 5+ jours consécutifs
- **Jaune** : 3-4 jours consécutifs

## 📊 API Endpoints

### Authentification
- `POST /api/auth/register` - Inscription
- `POST /api/auth/login` - Connexion
- `GET /api/auth/me` - Profil utilisateur

### Symptômes
- `POST /api/symptoms` - Créer un symptôme
- `GET /api/symptoms` - Liste des symptômes
- `GET /api/symptoms/stats` - Statistiques
- `GET /api/symptoms/:id` - Détails d'un symptôme
- `DELETE /api/symptoms/:id` - Supprimer un symptôme

### Historique médical
- `POST /api/medical-history` - Créer un enregistrement
- `GET /api/medical-history` - Liste de l'historique
- `GET /api/medical-history/type/:type` - Par type
- `GET /api/medical-history/stats` - Statistiques
- `PUT /api/medical-history/:id` - Mettre à jour
- `DELETE /api/medical-history/:id` - Supprimer

### Alertes
- `GET /api/alerts` - Liste des alertes
- `GET /api/alerts/stats` - Statistiques
- `GET /api/alerts/risk-level` - Niveau de risque
- `PATCH /api/alerts/:id/status` - Mettre à jour le statut

## 🎨 Design System

L'application utilise un système de design personnalisé avec :
- Variables CSS pour les couleurs, espacements, typographie
- Classes utilitaires
- Composants réutilisables
- Thème médical moderne (bleu/vert)
- Design responsive

## 📱 Optimisation pour faible connectivité

- Architecture légère sans dépendances lourdes
- Compression des assets
- Mise en cache des données
- Interface minimaliste
- Graphiques optimisés

## 🔧 Production

### Build du frontend
```bash
cd client
npm run build
```

Les fichiers de production seront dans `client/dist/`

### Déploiement
1. Configurer les variables d'environnement de production
2. Utiliser un serveur MySQL en production
3. Déployer le backend sur un serveur Node.js
4. Servir le frontend via Nginx ou Apache

## 📝 Licence

MIT

## 👥 Support

Pour toute question ou problème, contactez l'équipe de développement.

---

**MEDI-LINK** - Améliorer la prévention et le suivi médical dans les communautés locales 🏥

# MEDI-LINK Backend API

API REST pour l'application MEDI-LINK de suivi de santé communautaire.

## Technologies

- Node.js + Express
- MySQL
- JWT pour l'authentification
- Bcrypt pour le hashage des mots de passe

## Installation

```bash
npm install
```

## Configuration

Créer un fichier `.env` basé sur `.env.example` :

```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=medilink
JWT_SECRET=your_secret_key
JWT_EXPIRE=7d
CLIENT_URL=http://localhost:5173
```

## Base de données

Exécuter le schéma SQL :

```bash
mysql -u root -p < database/schema.sql
```

## Démarrage

```bash
npm run dev
```

Le serveur démarre sur http://localhost:5000

## Structure

```
server/
├── config/           # Configuration (database)
├── database/         # Schéma SQL
├── middleware/       # Middlewares (auth, roleCheck)
├── models/           # Modèles (User, Symptom, MedicalHistory, Alert)
├── routes/           # Routes API
├── services/         # Services métier (alertService)
└── server.js         # Point d'entrée
```

## API Endpoints

### Authentification

#### POST /api/auth/register
Inscription d'un nouvel utilisateur.

**Body:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "first_name": "John",
  "last_name": "Doe",
  "role": "patient",
  "phone": "+237 6XX XX XX XX",
  "date_of_birth": "1990-01-01",
  "gender": "M"
}
```

#### POST /api/auth/login
Connexion d'un utilisateur.

**Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "token": "jwt_token",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "first_name": "John",
    "last_name": "Doe",
    "role": "patient"
  }
}
```

#### GET /api/auth/me
Récupérer le profil de l'utilisateur connecté.

**Headers:** `Authorization: Bearer {token}`

### Symptômes

#### POST /api/symptoms
Créer un nouveau symptôme.

**Headers:** `Authorization: Bearer {token}`

**Body:**
```json
{
  "symptom_date": "2024-01-15",
  "temperature": 38.5,
  "blood_pressure_systolic": 130,
  "blood_pressure_diastolic": 85,
  "blood_sugar": 110,
  "pain_level": 5,
  "pain_location": "Tête",
  "other_symptoms": "Fatigue, nausées",
  "comments": "Symptômes depuis ce matin"
}
```

#### GET /api/symptoms
Récupérer les symptômes de l'utilisateur.

**Headers:** `Authorization: Bearer {token}`

**Query params:**
- `limit`: Nombre de résultats (défaut: 30)
- `user_id`: ID du patient (pour agents de santé)

#### GET /api/symptoms/stats
Statistiques des symptômes.

**Headers:** `Authorization: Bearer {token}`

**Query params:**
- `days`: Période en jours (défaut: 30)
- `user_id`: ID du patient (pour agents de santé)

### Historique médical

#### POST /api/medical-history
Créer un enregistrement médical.

**Headers:** `Authorization: Bearer {token}`

**Rôles autorisés:** health_agent, admin

**Body:**
```json
{
  "user_id": 1,
  "type": "consultation",
  "title": "Consultation générale",
  "description": "Examen de routine",
  "date": "2024-01-15",
  "doctor_name": "Dr. Smith",
  "facility": "Centre de Santé"
}
```

#### GET /api/medical-history
Récupérer l'historique médical.

**Headers:** `Authorization: Bearer {token}`

**Query params:**
- `user_id`: ID du patient (pour agents de santé)

### Alertes

#### GET /api/alerts
Récupérer les alertes.

**Headers:** `Authorization: Bearer {token}`

**Query params:**
- `status`: Filtrer par statut (active, acknowledged, resolved)
- `user_id`: ID du patient (pour agents de santé)

#### GET /api/alerts/risk-level
Obtenir le niveau de risque global.

**Headers:** `Authorization: Bearer {token}`

**Query params:**
- `user_id`: ID du patient (pour agents de santé)

#### PATCH /api/alerts/:id/status
Mettre à jour le statut d'une alerte.

**Headers:** `Authorization: Bearer {token}`

**Rôles autorisés:** health_agent, admin

**Body:**
```json
{
  "status": "acknowledged"
}
```

## Modèles de données

### User
- id, email, password, first_name, last_name
- role (patient, health_agent, admin)
- phone, date_of_birth, gender, address
- created_at, updated_at

### Symptom
- id, user_id, recorded_by, symptom_date
- temperature, blood_pressure_systolic, blood_pressure_diastolic
- blood_sugar, pain_level, pain_location
- other_symptoms, comments
- created_at, updated_at

### MedicalHistory
- id, user_id, type, title, description
- date, doctor_name, facility, documents
- created_by, created_at, updated_at

### Alert
- id, user_id, symptom_id, alert_type
- severity (low, medium, high)
- message, status (active, acknowledged, resolved)
- acknowledged_by, acknowledged_at
- created_at, updated_at

## Système d'alertes

Le service `alertService` analyse automatiquement les symptômes et génère des alertes selon les règles :

- **Fièvre** : > 38.5°C (high), 37.5-38.5°C (medium)
- **Tension** : > 140 ou < 90 (high), 130-140 ou 90-100 (medium)
- **Glycémie** : > 180 ou < 70 (high), 140-180 (medium)
- **Persistance** : 5+ jours (high), 3-4 jours (medium)

## Sécurité

- Mots de passe hashés avec bcrypt
- Authentification JWT
- Validation des entrées avec express-validator
- Contrôle d'accès basé sur les rôles
- Protection CORS

## Licence

MIT

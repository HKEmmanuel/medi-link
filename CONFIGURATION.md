# 🔧 Guide de Configuration MEDI-LINK

## Problème Identifié

Vous rencontrez une erreur de connexion car :
1. ❌ Le fichier `.env` n'existe pas dans `server/`
2. ❌ MySQL n'est peut-être pas démarré

## ✅ Solutions

### Option 1 : Utiliser SQLite (Plus Simple - Recommandé pour Démarrage Rapide)

Si vous voulez tester rapidement l'application sans installer MySQL, je peux modifier le backend pour utiliser SQLite.

### Option 2 : Configurer MySQL (Solution Complète)

#### Étape 1 : Vérifier/Installer MySQL

**Vérifier si MySQL est installé :**
```powershell
mysql --version
```

**Si MySQL n'est pas installé :**
1. Téléchargez MySQL Community Server : https://dev.mysql.com/downloads/mysql/
2. Ou utilisez XAMPP : https://www.apachefriends.org/

#### Étape 2 : Démarrer MySQL

**Avec XAMPP :**
- Ouvrez XAMPP Control Panel
- Cliquez sur "Start" pour MySQL

**Avec MySQL Service :**
```powershell
# Démarrer le service MySQL
net start MySQL80

# Ou via Services Windows (services.msc)
```

#### Étape 3 : Créer le fichier .env

**Créez le fichier `server/.env` avec ce contenu :**

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database Configuration
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=medilink
DB_PORT=3306

# JWT Configuration
JWT_SECRET=medi_link_super_secret_jwt_key_2024_change_in_production
JWT_EXPIRE=7d

# CORS
CLIENT_URL=http://localhost:5173
```

**⚠️ Important :** Remplacez `DB_PASSWORD=` par votre mot de passe MySQL root.

#### Étape 4 : Créer la Base de Données

**Ouvrez MySQL :**
```powershell
mysql -u root -p
```

**Exécutez ces commandes :**
```sql
-- Créer la base de données
CREATE DATABASE medilink CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Utiliser la base
USE medilink;

-- Quitter
exit;
```

**Puis importez le schéma :**
```powershell
# Depuis le dossier sante/
mysql -u root -p medilink < server/database/schema.sql
```

**Ou via MySQL Workbench :**
1. Ouvrez MySQL Workbench
2. Connectez-vous
3. File → Run SQL Script
4. Sélectionnez `server/database/schema.sql`

#### Étape 5 : Redémarrer l'Application

```powershell
# Arrêtez le serveur actuel (Ctrl+C)
# Puis redémarrez
npm run dev
```

---

## 🚀 Démarrage Rapide (Sans MySQL)

Si vous voulez tester immédiatement sans MySQL, dites-moi et je vais :
1. Modifier le backend pour utiliser SQLite (base de données fichier)
2. Créer automatiquement les tables
3. Vous pourrez démarrer directement

---

## 📝 Vérification de la Configuration

**Une fois MySQL configuré, vérifiez :**

1. **MySQL est démarré :**
```powershell
mysql -u root -p -e "SELECT 1"
```

2. **La base existe :**
```powershell
mysql -u root -p -e "SHOW DATABASES LIKE 'medilink'"
```

3. **Les tables sont créées :**
```powershell
mysql -u root -p medilink -e "SHOW TABLES"
```

Vous devriez voir : `alert_rules`, `alerts`, `medical_history`, `symptoms`, `users`

---

## ❓ Quelle Option Choisissez-vous ?

**Option A** : Je configure MySQL (suivez les étapes ci-dessus)
**Option B** : Utilisez SQLite pour un démarrage rapide (je modifie le code)

Dites-moi quelle option vous préférez !

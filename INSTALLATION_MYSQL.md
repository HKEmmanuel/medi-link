# 📥 Guide d'Installation MySQL pour MEDI-LINK

## ✅ Fichier .env Créé

Le fichier `server/.env` a été créé avec succès !

## 🔍 Situation Actuelle

MySQL n'est pas installé sur votre système. Vous avez **3 options** :

---

## Option 1 : Installer XAMPP (⭐ RECOMMANDÉ - Le Plus Simple)

### Avantages
- Installation facile en un clic
- Inclut MySQL + phpMyAdmin (interface graphique)
- Pas de configuration complexe
- Idéal pour le développement

### Installation

1. **Télécharger XAMPP**
   - Allez sur : https://www.apachefriends.org/
   - Téléchargez la version Windows
   - Taille : ~150 MB

2. **Installer XAMPP**
   - Exécutez le fichier téléchargé
   - Installez dans `C:\xampp` (par défaut)
   - Sélectionnez au minimum : MySQL, phpMyAdmin

3. **Démarrer MySQL**
   - Ouvrez XAMPP Control Panel
   - Cliquez sur "Start" à côté de MySQL
   - Le bouton devient vert

4. **Créer la Base de Données**
   
   **Méthode A - Via phpMyAdmin (Interface Graphique) :**
   - Ouvrez votre navigateur
   - Allez sur : http://localhost/phpmyadmin
   - Cliquez sur "Nouvelle base de données"
   - Nom : `medilink`
   - Interclassement : `utf8mb4_unicode_ci`
   - Cliquez sur "Créer"
   - Cliquez sur "Importer"
   - Choisissez le fichier : `server/database/schema.sql`
   - Cliquez sur "Exécuter"

   **Méthode B - Via Ligne de Commande :**
   ```powershell
   # Ajouter MySQL au PATH temporairement
   $env:Path += ";C:\xampp\mysql\bin"
   
   # Créer la base et importer le schéma
   mysql -u root -e "CREATE DATABASE medilink CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci"
   mysql -u root medilink < server/database/schema.sql
   ```

5. **Vérifier l'Installation**
   ```powershell
   # Ajouter MySQL au PATH
   $env:Path += ";C:\xampp\mysql\bin"
   
   # Vérifier
   mysql -u root -e "SHOW DATABASES LIKE 'medilink'"
   mysql -u root medilink -e "SHOW TABLES"
   ```

6. **Redémarrer l'Application**
   ```powershell
   # Arrêtez le serveur actuel (Ctrl+C dans le terminal)
   # Puis redémarrez
   npm run dev
   ```

---

## Option 2 : Installer MySQL Community Server

### Installation

1. **Télécharger MySQL**
   - Allez sur : https://dev.mysql.com/downloads/mysql/
   - Choisissez "Windows (x86, 64-bit), MSI Installer"
   - Téléchargez le fichier (~400 MB)

2. **Installer MySQL**
   - Exécutez le MSI Installer
   - Choisissez "Developer Default"
   - Suivez l'assistant d'installation
   - **Important** : Notez le mot de passe root que vous définissez !

3. **Configurer le fichier .env**
   
   Éditez `server/.env` et ajoutez votre mot de passe :
   ```env
   DB_PASSWORD=votre_mot_de_passe_root
   ```

4. **Créer la Base de Données**
   ```powershell
   # Se connecter à MySQL
   mysql -u root -p
   
   # Entrez votre mot de passe
   # Puis exécutez :
   CREATE DATABASE medilink CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   exit;
   
   # Importer le schéma
   mysql -u root -p medilink < server/database/schema.sql
   ```

---

## Option 3 : Utiliser une Base de Données en Ligne (Temporaire)

### Services Gratuits
- **Railway** : https://railway.app/ (MySQL gratuit)
- **PlanetScale** : https://planetscale.com/ (MySQL compatible)
- **Clever Cloud** : https://www.clever-cloud.com/

Une fois le service créé, modifiez `server/.env` avec les informations de connexion fournies.

---

## 🚀 Après Installation

### 1. Vérifier que MySQL Fonctionne

```powershell
# Pour XAMPP
$env:Path += ";C:\xampp\mysql\bin"

# Pour MySQL Community
# (Normalement déjà dans le PATH)

# Test de connexion
mysql -u root -p -e "SELECT VERSION()"
```

### 2. Vérifier la Base de Données

```powershell
# Vérifier que la base existe
mysql -u root -p -e "SHOW DATABASES LIKE 'medilink'"

# Vérifier les tables
mysql -u root -p medilink -e "SHOW TABLES"
```

Vous devriez voir 5 tables :
- `alert_rules`
- `alerts`
- `medical_history`
- `symptoms`
- `users`

### 3. Vérifier le Compte Admin

```powershell
mysql -u root -p medilink -e "SELECT email, role FROM users WHERE role='admin'"
```

Vous devriez voir : `admin@medilink.com`

### 4. Redémarrer l'Application

```powershell
# Dans le terminal où tourne npm run dev
# Appuyez sur Ctrl+C pour arrêter
# Puis redémarrez
npm run dev
```

### 5. Tester la Connexion

- Ouvrez : http://localhost:5173
- Connectez-vous avec :
  - Email : `admin@medilink.com`
  - Mot de passe : `admin123`

---

## ❓ Dépannage

### Erreur : "Access denied for user 'root'"
- Vérifiez le mot de passe dans `server/.env`
- Pour XAMPP, le mot de passe par défaut est vide : `DB_PASSWORD=`

### Erreur : "Can't connect to MySQL server"
- Vérifiez que MySQL est démarré (XAMPP Control Panel ou Services Windows)
- Vérifiez le port dans `.env` : `DB_PORT=3306`

### Erreur : "Unknown database 'medilink'"
- La base n'a pas été créée
- Exécutez : `mysql -u root -p -e "CREATE DATABASE medilink"`

### Les tables n'existent pas
- Importez le schéma : `mysql -u root -p medilink < server/database/schema.sql`

---

## 📞 Besoin d'Aide ?

Si vous rencontrez des problèmes, dites-moi :
1. Quelle option vous avez choisie
2. À quelle étape vous êtes bloqué
3. Le message d'erreur exact

Je vous aiderai à résoudre le problème !

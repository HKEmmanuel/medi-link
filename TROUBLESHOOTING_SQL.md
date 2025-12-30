# 🔧 Guide de Dépannage - Importation SQL

## Problème Rencontré

Vous avez des difficultés à importer le fichier `schema.sql` dans phpMyAdmin ou via ligne de commande.

---

## ✅ Solution 1 : Importation en 2 Étapes (RECOMMANDÉ)

J'ai divisé le schéma en 2 fichiers plus petits pour faciliter l'importation :

### Étape 1 : Créer les Tables

**Via phpMyAdmin :**
1. Ouvrez http://localhost/phpmyadmin
2. Connectez-vous (utilisateur: `root`, mot de passe: vide ou votre mot de passe)
3. Cliquez sur la base de données `medilink` dans le menu de gauche
   - Si elle n'existe pas : cliquez sur "Nouvelle base de données", nommez-la `medilink`, interclassement `utf8mb4_unicode_ci`, puis "Créer"
4. Cliquez sur l'onglet **"SQL"** en haut
5. Ouvrez le fichier `server/database/schema_part1_tables.sql` dans un éditeur de texte
6. **Copiez tout le contenu** du fichier
7. **Collez** dans la zone de texte de phpMyAdmin
8. Cliquez sur **"Exécuter"** en bas à droite
9. Vous devriez voir : "5 requêtes ont été exécutées avec succès"

### Étape 2 : Insérer les Données

1. Toujours dans phpMyAdmin, onglet **"SQL"**
2. Ouvrez le fichier `server/database/schema_part2_data.sql`
3. **Copiez tout le contenu**
4. **Collez** dans la zone de texte
5. Cliquez sur **"Exécuter"**
6. Vous devriez voir : "10 requêtes ont été exécutées avec succès"

### Vérification

1. Cliquez sur la base `medilink` dans le menu de gauche
2. Vous devriez voir **5 tables** :
   - alert_rules (7 lignes)
   - alerts (0 ligne)
   - medical_history (0 ligne)
   - symptoms (0 ligne)
   - users (1 ligne)

3. Cliquez sur la table `users`
4. Cliquez sur "Afficher"
5. Vous devriez voir l'utilisateur : `admin@medilink.com`

---

## ✅ Solution 2 : Copier-Coller Direct

Si l'importation de fichier ne fonctionne pas, utilisez le copier-coller :

### Pour les Tables

1. Ouvrez http://localhost/phpmyadmin
2. Sélectionnez la base `medilink`
3. Onglet "SQL"
4. Copiez et collez ce code :

```sql
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    role ENUM('patient', 'health_agent', 'admin') DEFAULT 'patient',
    phone VARCHAR(20),
    date_of_birth DATE,
    gender ENUM('M', 'F', 'other'),
    address TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

5. Exécutez
6. Répétez pour chaque table (voir `schema_part1_tables.sql`)

### Pour les Données

Après avoir créé toutes les tables, copiez-collez :

```sql
INSERT INTO users (email, password, first_name, last_name, role) VALUES
('admin@medilink.com', '$2a$10$vI8aWBnW3fID.ZQ4/zo1G.q1lRps.9cGLcZEiGDMVr5yUP1KUOYTa', 'Admin', 'MEDI-LINK', 'admin');
```

---

## ✅ Solution 3 : Via Console MySQL (WampServer)

Si phpMyAdmin ne fonctionne pas :

```powershell
# Trouver MySQL de WampServer
$mysqlPath = Get-ChildItem "C:\wamp64\bin\mysql" | Select-Object -First 1
$env:Path += ";$($mysqlPath.FullName)\bin"

# Créer la base si elle n'existe pas
mysql -u root -e "CREATE DATABASE IF NOT EXISTS medilink CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci"

# Importer partie 1 (tables)
mysql -u root medilink < server/database/schema_part1_tables.sql

# Importer partie 2 (données)
mysql -u root medilink < server/database/schema_part2_data.sql

# Vérifier
mysql -u root medilink -e "SHOW TABLES"
mysql -u root medilink -e "SELECT email FROM users"
```

---

## ❓ Erreurs Courantes et Solutions

### Erreur : "Table already exists"
**Solution** : Les tables existent déjà. Vous pouvez :
- Ignorer l'erreur (les tables sont déjà créées)
- Ou supprimer les tables existantes :
  ```sql
  DROP TABLE IF EXISTS alerts;
  DROP TABLE IF EXISTS medical_history;
  DROP TABLE IF EXISTS symptoms;
  DROP TABLE IF EXISTS alert_rules;
  DROP TABLE IF EXISTS users;
  ```
  Puis réimporter.

### Erreur : "Cannot add foreign key constraint"
**Solution** : Les tables doivent être créées dans l'ordre :
1. D'abord `users`
2. Puis `symptoms`, `medical_history`, `alert_rules`
3. Enfin `alerts`

Utilisez `schema_part1_tables.sql` qui respecte cet ordre.

### Erreur : "Duplicate entry for key 'PRIMARY'"
**Solution** : Les données existent déjà. Vous pouvez :
- Ignorer (les données sont déjà là)
- Ou vider la table : `TRUNCATE TABLE users;` puis réinsérer

### phpMyAdmin : "Script timeout"
**Solution** : Le fichier est trop gros. Utilisez les fichiers séparés (`schema_part1` et `schema_part2`).

### phpMyAdmin : Erreur d'encodage
**Solution** : 
1. Vérifiez que la base utilise `utf8mb4_unicode_ci`
2. Dans phpMyAdmin, allez dans "Opérations" → "Interclassement" → Sélectionnez `utf8mb4_unicode_ci`

---

## 🎯 Après l'Importation Réussie

### 1. Vérifier dans phpMyAdmin

- Base `medilink` existe ✓
- 5 tables créées ✓
- Table `users` contient 1 ligne (admin) ✓
- Table `alert_rules` contient 7 lignes ✓

### 2. Redémarrer l'Application

```powershell
# Arrêtez npm run dev (Ctrl+C)
# Puis redémarrez
npm run dev
```

### 3. Tester la Connexion

1. Ouvrez http://localhost:5173
2. Connectez-vous :
   - Email : `admin@medilink.com`
   - Mot de passe : `admin123`
3. Vous devriez voir le tableau de bord !

---

## 📞 Besoin d'Aide ?

Si vous rencontrez toujours des problèmes, dites-moi :
1. **Quelle méthode** vous utilisez (phpMyAdmin, console, script)
2. **Le message d'erreur exact** que vous voyez
3. **À quelle étape** ça bloque

Je vous aiderai à résoudre le problème spécifique !

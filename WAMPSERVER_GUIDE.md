# 🟢 Configuration MySQL avec WampServer

## ✅ Excellent Choix !

WampServer est parfait pour le développement. Voici comment configurer MEDI-LINK avec WampServer.

---

## 📋 Étapes de Configuration

### 1. Démarrer WampServer

1. **Lancez WampServer**
   - Cliquez sur l'icône WampServer dans la barre des tâches
   - Attendez que l'icône devienne **verte** (tous les services démarrés)
   - Si l'icône est **orange** : seulement Apache démarre
   - Si l'icône est **rouge** : aucun service ne démarre

2. **Vérifier que MySQL est démarré**
   - Clic gauche sur l'icône WampServer
   - Vérifiez que "MySQL" est coché/démarré
   - Si non, cliquez sur "MySQL" → "Service" → "Start/Resume Service"

### 2. Trouver le Chemin MySQL de WampServer

WampServer installe généralement MySQL dans :
- `C:\wamp64\bin\mysql\mysql8.x.x\bin\` (pour Wamp 64 bits)
- `C:\wamp\bin\mysql\mysql8.x.x\bin\` (pour Wamp 32 bits)

### 3. Créer la Base de Données

**Option A - Via phpMyAdmin (Interface Graphique - RECOMMANDÉ) :**

1. Ouvrez votre navigateur
2. Allez sur : **http://localhost/phpmyadmin**
3. Connectez-vous (par défaut : utilisateur `root`, mot de passe vide)
4. Cliquez sur **"Nouvelle base de données"** (à gauche)
5. Nom de la base : `medilink`
6. Interclassement : `utf8mb4_unicode_ci`
7. Cliquez sur **"Créer"**
8. Cliquez sur la base `medilink` dans le menu de gauche
9. Cliquez sur l'onglet **"Importer"**
10. Cliquez sur **"Choisir un fichier"**
11. Sélectionnez : `C:\Users\DELL\sante\server\database\schema.sql`
12. Cliquez sur **"Exécuter"** en bas de la page
13. Vous devriez voir : "Importation réussie" avec 5 tables créées

**Option B - Via Ligne de Commande :**

```powershell
# Trouver la version MySQL de WampServer
$mysqlPath = Get-ChildItem "C:\wamp64\bin\mysql" | Select-Object -First 1

# Ajouter MySQL au PATH temporairement
$env:Path += ";$($mysqlPath.FullName)\bin"

# Créer la base de données
& "$($mysqlPath.FullName)\bin\mysql.exe" -u root -e "CREATE DATABASE medilink CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci"

# Importer le schéma
& "$($mysqlPath.FullName)\bin\mysql.exe" -u root medilink < server/database/schema.sql

# Vérifier
& "$($mysqlPath.FullName)\bin\mysql.exe" -u root medilink -e "SHOW TABLES"
```

### 4. Vérifier le Fichier .env

Le fichier `server/.env` a déjà été créé. Vérifiez qu'il contient :

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=medilink
DB_PORT=3306
```

**⚠️ Important :** 
- Par défaut, WampServer n'a **pas de mot de passe** pour root
- Laissez `DB_PASSWORD=` vide (sans guillemets)
- Si vous avez défini un mot de passe, ajoutez-le : `DB_PASSWORD=votre_mot_de_passe`

### 5. Vérifier la Configuration

**Via phpMyAdmin :**
1. Allez sur http://localhost/phpmyadmin
2. Cliquez sur la base `medilink`
3. Vous devriez voir 5 tables :
   - `alert_rules`
   - `alerts`
   - `medical_history`
   - `symptoms`
   - `users`
4. Cliquez sur la table `users`
5. Cliquez sur "Afficher"
6. Vous devriez voir l'utilisateur admin : `admin@medilink.com`

### 6. Redémarrer l'Application

```powershell
# Dans le terminal où tourne npm run dev
# Appuyez sur Ctrl+C pour arrêter

# Puis redémarrez
npm run dev
```

### 7. Tester la Connexion

1. Ouvrez votre navigateur
2. Allez sur : **http://localhost:5173**
3. Vous devriez voir la page de connexion MEDI-LINK
4. Connectez-vous avec :
   - **Email** : `admin@medilink.com`
   - **Mot de passe** : `admin123`

---

## 🔧 Dépannage WampServer

### L'icône WampServer est Orange ou Rouge

**Problème** : Apache ou MySQL ne démarre pas

**Solutions** :
1. **Port 80 occupé** (pour Apache) :
   - Skype ou d'autres applications utilisent le port 80
   - Fermez Skype ou changez le port d'Apache

2. **Port 3306 occupé** (pour MySQL) :
   - Une autre instance MySQL est en cours
   - Ouvrez le Gestionnaire des tâches
   - Arrêtez les processus MySQL existants

3. **Redémarrer tous les services** :
   - Clic gauche sur l'icône WampServer
   - "Redémarrer tous les services"

### Erreur "Access denied for user 'root'"

**Si vous avez défini un mot de passe root :**
1. Éditez `server/.env`
2. Ajoutez votre mot de passe : `DB_PASSWORD=votre_mot_de_passe`

**Pour réinitialiser le mot de passe root :**
1. Clic gauche sur l'icône WampServer
2. MySQL → Console MySQL
3. Tapez : `ALTER USER 'root'@'localhost' IDENTIFIED BY '';`
4. Laissez `DB_PASSWORD=` vide dans `.env`

### phpMyAdmin ne s'ouvre pas

1. Vérifiez que WampServer est démarré (icône verte)
2. Essayez : http://127.0.0.1/phpmyadmin
3. Vérifiez que Apache est démarré

### La base de données n'apparaît pas

1. Rafraîchissez phpMyAdmin (F5)
2. Vérifiez que vous avez bien créé la base `medilink`
3. Vérifiez l'interclassement : `utf8mb4_unicode_ci`

---

## 📊 Commandes Utiles

### Vérifier que MySQL fonctionne

```powershell
# Trouver MySQL de WampServer
$mysqlPath = Get-ChildItem "C:\wamp64\bin\mysql" | Select-Object -First 1
$env:Path += ";$($mysqlPath.FullName)\bin"

# Test de connexion
mysql -u root -e "SELECT VERSION()"
```

### Voir les bases de données

```powershell
mysql -u root -e "SHOW DATABASES"
```

### Voir les tables de medilink

```powershell
mysql -u root medilink -e "SHOW TABLES"
```

### Voir les utilisateurs

```powershell
mysql -u root medilink -e "SELECT email, role FROM users"
```

---

## ✅ Checklist de Vérification

- [ ] WampServer est démarré (icône verte)
- [ ] MySQL est démarré dans WampServer
- [ ] Base de données `medilink` créée
- [ ] Schéma importé (5 tables visibles)
- [ ] Utilisateur admin existe
- [ ] Fichier `server/.env` configuré
- [ ] Application redémarrée
- [ ] Connexion réussie sur http://localhost:5173

---

## 🎯 Prochaines Étapes

Une fois la base de données configurée :

1. **Arrêtez le serveur actuel** : Ctrl+C dans le terminal
2. **Redémarrez** : `npm run dev`
3. **Testez la connexion** : http://localhost:5173
4. **Connectez-vous** avec admin@medilink.com / admin123

Si tout fonctionne, vous verrez le tableau de bord avec vos statistiques !

---

## 💡 Astuce

Pour éviter de taper le chemin complet de MySQL à chaque fois, ajoutez-le au PATH système :

1. Recherchez "Variables d'environnement" dans Windows
2. Cliquez sur "Variables d'environnement"
3. Dans "Variables système", sélectionnez "Path"
4. Cliquez sur "Modifier"
5. Ajoutez : `C:\wamp64\bin\mysql\mysql8.x.x\bin` (remplacez par votre version)
6. Redémarrez PowerShell

Ensuite, vous pourrez simplement taper `mysql -u root` !

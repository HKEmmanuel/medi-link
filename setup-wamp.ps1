# Script de configuration automatique pour WampServer
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "MEDI-LINK - Configuration WampServer" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Trouver MySQL de WampServer
Write-Host "Recherche de MySQL WampServer..." -ForegroundColor Yellow

$wampPaths = @("C:\wamp64\bin\mysql", "C:\wamp\bin\mysql")
$mysqlPath = $null

foreach ($path in $wampPaths) {
    if (Test-Path $path) {
        $mysqlDir = Get-ChildItem $path | Select-Object -First 1
        if ($mysqlDir) {
            $mysqlPath = Join-Path $mysqlDir.FullName "bin"
            break
        }
    }
}

if (-not $mysqlPath) {
    Write-Host "❌ MySQL WampServer non trouvé!" -ForegroundColor Red
    Write-Host "Veuillez vérifier que WampServer est installé." -ForegroundColor Red
    Write-Host ""
    Write-Host "Chemins vérifiés:" -ForegroundColor Yellow
    foreach ($path in $wampPaths) {
        Write-Host "  - $path" -ForegroundColor Gray
    }
    Write-Host ""
    pause
    exit 1
}

Write-Host "✓ MySQL trouvé: $mysqlPath" -ForegroundColor Green
Write-Host ""

# Ajouter MySQL au PATH
$env:Path += ";$mysqlPath"

# Tester la connexion MySQL
Write-Host "Test de connexion à MySQL..." -ForegroundColor Yellow
try {
    $version = & "$mysqlPath\mysql.exe" -u root -e "SELECT VERSION()" 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✓ Connexion MySQL réussie!" -ForegroundColor Green
    } else {
        throw "Erreur de connexion"
    }
} catch {
    Write-Host "❌ Impossible de se connecter à MySQL" -ForegroundColor Red
    Write-Host "Assurez-vous que WampServer est démarré (icône verte)" -ForegroundColor Yellow
    Write-Host ""
    pause
    exit 1
}

Write-Host ""

# Créer la base de données
Write-Host "Création de la base de données 'medilink'..." -ForegroundColor Yellow
try {
    & "$mysqlPath\mysql.exe" -u root -e "CREATE DATABASE IF NOT EXISTS medilink CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci" 2>&1 | Out-Null
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✓ Base de données 'medilink' créée!" -ForegroundColor Green
    } else {
        throw "Erreur de création"
    }
} catch {
    Write-Host "⚠ Erreur lors de la création de la base" -ForegroundColor Yellow
    Write-Host "La base existe peut-être déjà." -ForegroundColor Gray
}

Write-Host ""

# Importer le schéma
Write-Host "Importation du schéma SQL..." -ForegroundColor Yellow
$schemaPath = Join-Path $PSScriptRoot "server\database\schema.sql"

if (-not (Test-Path $schemaPath)) {
    Write-Host "❌ Fichier schema.sql non trouvé: $schemaPath" -ForegroundColor Red
    pause
    exit 1
}

try {
    Get-Content $schemaPath | & "$mysqlPath\mysql.exe" -u root medilink 2>&1 | Out-Null
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✓ Schéma importé avec succès!" -ForegroundColor Green
    } else {
        throw "Erreur d'importation"
    }
} catch {
    Write-Host "❌ Erreur lors de l'importation du schéma" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
    pause
    exit 1
}

Write-Host ""

# Vérifier les tables
Write-Host "Vérification des tables..." -ForegroundColor Yellow
$tables = & "$mysqlPath\mysql.exe" -u root medilink -e "SHOW TABLES" 2>&1

if ($tables -match "alert_rules" -and $tables -match "users") {
    Write-Host "✓ Tables créées avec succès!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Tables trouvées:" -ForegroundColor Cyan
    Write-Host "  - alert_rules" -ForegroundColor Gray
    Write-Host "  - alerts" -ForegroundColor Gray
    Write-Host "  - medical_history" -ForegroundColor Gray
    Write-Host "  - symptoms" -ForegroundColor Gray
    Write-Host "  - users" -ForegroundColor Gray
} else {
    Write-Host "⚠ Problème avec les tables" -ForegroundColor Yellow
}

Write-Host ""

# Vérifier l'utilisateur admin
Write-Host "Vérification de l'utilisateur admin..." -ForegroundColor Yellow
$admin = & "$mysqlPath\mysql.exe" -u root medilink -e "SELECT email FROM users WHERE role='admin' LIMIT 1" 2>&1

if ($admin -match "admin@medilink.com") {
    Write-Host "✓ Utilisateur admin créé!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Compte de test:" -ForegroundColor Cyan
    Write-Host "  Email: admin@medilink.com" -ForegroundColor White
    Write-Host "  Mot de passe: admin123" -ForegroundColor White
} else {
    Write-Host "⚠ Utilisateur admin non trouvé" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "✅ Configuration terminée!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Prochaines étapes:" -ForegroundColor Yellow
Write-Host "1. Vérifiez que le fichier server\.env est configuré" -ForegroundColor White
Write-Host "2. Redémarrez l'application: npm run dev" -ForegroundColor White
Write-Host "3. Ouvrez: http://localhost:5173" -ForegroundColor White
Write-Host "4. Connectez-vous avec admin@medilink.com / admin123" -ForegroundColor White
Write-Host ""
Write-Host "Appuyez sur une touche pour continuer..." -ForegroundColor Gray
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")

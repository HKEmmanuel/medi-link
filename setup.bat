@echo off
echo ========================================
echo MEDI-LINK - Configuration Rapide
echo ========================================
echo.

echo Etape 1: Creation du fichier .env
echo.

cd server

(
echo # Server Configuration
echo PORT=5000
echo NODE_ENV=development
echo.
echo # Database Configuration
echo DB_HOST=localhost
echo DB_USER=root
echo DB_PASSWORD=
echo DB_NAME=medilink
echo DB_PORT=3306
echo.
echo # JWT Configuration
echo JWT_SECRET=medi_link_super_secret_jwt_key_2024_change_in_production
echo JWT_EXPIRE=7d
echo.
echo # CORS
echo CLIENT_URL=http://localhost:5173
) > .env

echo ✓ Fichier .env cree dans server/
echo.
echo IMPORTANT: Editez server/.env et ajoutez votre mot de passe MySQL
echo.
echo Etape 2: Verifiez que MySQL est demarre
echo.
echo Etape 3: Creez la base de donnees:
echo   mysql -u root -p -e "CREATE DATABASE medilink"
echo   mysql -u root -p medilink ^< server/database/schema.sql
echo.
echo Etape 4: Demarrez l'application:
echo   npm run dev
echo.
echo ========================================
pause

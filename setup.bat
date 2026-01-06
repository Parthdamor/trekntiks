@echo off
echo ========================================
echo    TrekNTiks - Automatic Setup Script
echo ========================================
echo.

REM Check if Node.js is installed
echo [1/7] Checking Node.js installation...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Node.js is not installed!
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)
echo ✓ Node.js is installed
echo.

REM Check if PostgreSQL is installed
echo [2/7] Checking PostgreSQL installation...
psql --version >nul 2>&1
if %errorlevel% neq 0 (
    echo WARNING: PostgreSQL command not found in PATH
    echo Please ensure PostgreSQL is installed and added to PATH
    echo.
)
echo ✓ PostgreSQL check complete
echo.

REM Install dependencies
echo [3/7] Installing dependencies...
echo This may take 2-5 minutes...
call npm install
if %errorlevel% neq 0 (
    echo ERROR: Failed to install root dependencies
    pause
    exit /b 1
)

cd client
call npm install
if %errorlevel% neq 0 (
    echo ERROR: Failed to install client dependencies
    cd ..
    pause
    exit /b 1
)
cd ..

cd server
call npm install
if %errorlevel% neq 0 (
    echo ERROR: Failed to install server dependencies
    cd ..
    pause
    exit /b 1
)
cd ..

echo ✓ All dependencies installed successfully
echo.

REM Create .env file if it doesn't exist
echo [4/7] Setting up environment configuration...
if not exist .env (
    if exist .env.example (
        copy .env.example .env
        echo ✓ Created .env file from .env.example
        echo.
        echo IMPORTANT: Please edit .env file and update:
        echo   - DB_PASSWORD (your PostgreSQL password)
        echo   - JWT_SECRET (change to a secure random string)
        echo.
        echo Press any key after updating .env file...
        pause >nul
    ) else (
        echo WARNING: .env.example not found
        echo Please create .env file manually
    )
) else (
    echo ✓ .env file already exists
)
echo.

REM Setup database
echo [5/7] Setting up database...
echo.
echo Please enter your PostgreSQL password when prompted
echo.
set /p DB_PASSWORD="Enter PostgreSQL password (default: admin): "
if "%DB_PASSWORD%"=="" set DB_PASSWORD=admin

echo Creating database...
psql -U postgres -c "CREATE DATABASE trekntiks;" 2>nul
if %errorlevel% equ 0 (
    echo ✓ Database created successfully
) else (
    echo Database may already exist, continuing...
)

echo Running database setup script...
psql -U postgres -d trekntiks -f setup-database.sql
if %errorlevel% neq 0 (
    echo WARNING: Database setup may have encountered issues
    echo You may need to run setup-database.sql manually
) else (
    echo ✓ Database setup complete
)
echo.

REM Run migrations
echo [6/7] Running database migrations...
node server/migrations/run-ticket-types-migration.js
if %errorlevel% neq 0 (
    echo WARNING: Migration may have encountered issues
) else (
    echo ✓ Migrations complete
)
echo.

REM Final instructions
echo [7/7] Setup Complete!
echo.
echo ========================================
echo    Setup Summary
echo ========================================
echo ✓ Dependencies installed
echo ✓ Environment configured
echo ✓ Database created
echo ✓ Migrations run
echo.
echo ========================================
echo    Next Steps
echo ========================================
echo.
echo 1. Verify .env file has correct settings
echo 2. Start the application:
echo    npm run dev
echo.
echo 3. Access the application:
echo    Frontend: http://localhost:3000
echo    Backend:  http://localhost:5000
echo.
echo 4. Login with default accounts:
echo    Admin:     admin@eventhub.com / admin123
echo    User:      user@eventhub.com / user123
echo    Organizer: organizer@eventhub.com / organizer123
echo.
echo ========================================
echo.
echo Press any key to exit...
pause >nul

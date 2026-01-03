@echo off
echo ========================================
echo EventHub Database Setup
echo ========================================

cd server

echo.
echo Step 1: Testing database connection...
node test-db-connection.js

if %errorlevel% neq 0 (
    echo ❌ Database connection failed!
    echo Please check your PostgreSQL server and database configuration.
    pause
    exit /b 1
)

echo.
echo Step 2: Running database migrations...
npm run migrate

if %errorlevel% neq 0 (
    echo ❌ Migration failed!
    pause
    exit /b 1
)

echo.
echo Step 3: Seeding sample data...
npm run seed

if %errorlevel% neq 0 (
    echo ❌ Seeding failed!
    pause
    exit /b 1
)

echo.
echo ✅ Database setup completed successfully!
echo.
echo Default Admin Login:
echo Email: admin@eventhub.com
echo Password: admin123
echo.
echo You can now start the server with: npm run dev
echo.
pause
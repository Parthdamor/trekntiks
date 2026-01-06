@echo off
echo ========================================
echo Running Ticket Types Migration
echo ========================================
echo.

REM Check if PostgreSQL is installed
where psql >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: PostgreSQL psql command not found!
    echo.
    echo Please install PostgreSQL or add it to PATH
    echo Or manually run the SQL file in pgAdmin/DBeaver
    echo.
    echo SQL File Location: server\migrations\ticket-types-schema.sql
    echo.
    pause
    exit /b 1
)

echo Found PostgreSQL psql command
echo.
echo Please enter your database details:
echo.

set /p DB_USER="Database User (default: postgres): "
if "%DB_USER%"=="" set DB_USER=postgres

set /p DB_NAME="Database Name (default: eventhub_db): "
if "%DB_NAME%"=="" set DB_NAME=eventhub_db

echo.
echo Running migration...
echo Database: %DB_NAME%
echo User: %DB_USER%
echo.

psql -U %DB_USER% -d %DB_NAME% -f server\migrations\ticket-types-schema.sql

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ========================================
    echo Migration completed successfully!
    echo ========================================
    echo.
    echo Next steps:
    echo 1. Restart your server
    echo 2. Test API: http://localhost:5000/api/events/1/ticket-types
    echo.
) else (
    echo.
    echo ========================================
    echo Migration failed!
    echo ========================================
    echo.
    echo Please check:
    echo 1. Database credentials are correct
    echo 2. Database exists
    echo 3. You have permissions
    echo.
    echo Or manually run SQL in pgAdmin/DBeaver
    echo SQL File: server\migrations\ticket-types-schema.sql
    echo.
)

pause

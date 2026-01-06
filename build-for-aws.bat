@echo off
echo ========================================
echo   Building TrekNTiks for AWS Deployment
echo ========================================
echo.

echo Step 1: Checking if client folder exists...
if not exist "client" (
    echo ERROR: client folder not found!
    pause
    exit /b 1
)

echo Step 2: Installing dependencies...
cd client
call npm install
if errorlevel 1 (
    echo ERROR: npm install failed!
    cd ..
    pause
    exit /b 1
)

echo.
echo Step 3: Building production bundle...
call npm run build
if errorlevel 1 (
    echo ERROR: Build failed!
    cd ..
    pause
    exit /b 1
)

cd ..

echo.
echo ========================================
echo   BUILD SUCCESSFUL!
echo ========================================
echo.
echo Build files are in: client\build\
echo.
echo Next Steps:
echo 1. Upload all files from client\build\ to your S3 bucket
echo 2. Make sure S3 Static Website Hosting is enabled
echo 3. Set Error Document to: index.html
echo 4. Update .env.production with your backend API URL
echo.
echo AWS S3 Configuration:
echo - Index document: index.html
echo - Error document: index.html
echo - Bucket Policy: Allow public read access
echo.
pause

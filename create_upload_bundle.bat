@echo off
title Swastik Titans - Create Upload Bundles (ZIP Packages)
color 0E
echo ================================================================
echo          SWASTIK TITANS - AUTOMATED UPLOAD BUNDLE CREATOR
echo ================================================================
echo.
echo [1/3] Building latest production bundle with Vite...
call npm run build

if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Build failed! Please fix errors before bundling.
    pause
    exit /b 1
)

echo.
echo [2/3] Creating Netlify Upload Package (swastik_titans_netlify_dist.zip)...
powershell -Command "Compress-Archive -Path dist\* -DestinationPath swastik_titans_netlify_dist.zip -Force"

echo.
echo [3/3] Creating Full Project Source Code Package (swastik_titans_full_source.zip)...
powershell -Command "Get-ChildItem -Path . -Exclude 'node_modules', '.git', '*.zip' | Compress-Archive -DestinationPath swastik_titans_full_source.zip -Force"

echo.
echo ================================================================
echo   SUCCESS! The following upload files have been created:
echo.
echo   1. Netlify Deploy ZIP (dist files):
echo      swastik_titans_netlify_dist.zip
echo.
echo   2. GitHub / Full Source Code ZIP:
echo      swastik_titans_full_source.zip
echo ================================================================
pause

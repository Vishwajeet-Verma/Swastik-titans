@echo off
title Swastik Titans - Netlify Automated Deployment
color 0A
echo ================================================================
echo          SWASTIK TITANS - NETLIFY CLOUD DEPLOYMENT
echo ================================================================
echo.
echo [1/3] Running production build with Vite...
call npm run build

if %ERRORLEVEL% NEQ 0 (
    echo.
    echo [ERROR] Production build failed! Please check errors above.
    pause
    exit /b %ERRORLEVEL%
)

echo.
echo [2/3] Build completed successfully! (dist directory ready)
echo.
echo [3/3] Deploying to Netlify Cloud (Frontend + Serverless Storage)...
echo * If prompted, authorize your Netlify account in the browser window.
echo.
call npx -y netlify-cli deploy --build --prod

echo.
echo ================================================================
echo   Deployment Process Completed! Your website is live on Netlify.
echo ================================================================
pause

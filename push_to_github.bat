@echo off
title Swastik Titans - Automated GitHub Deployment
color 0B
echo ================================================================
echo          SWASTIK TITANS - GITHUB REPOSITORY PUSH & DEPLOY
echo ================================================================
echo.

:: 1. Check if git is installed
where git >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Git is not installed or not found in PATH!
    echo Please download and install Git from https://git-scm.com
    echo.
    pause
    exit /b 1
)

:: 2. Initialize Git if not already initialized
if not exist ".git" (
    echo [1/4] Initializing Git repository...
    git init
    git branch -M main
) else (
    echo [1/4] Git repository found.
)

:: 3. Build project to ensure 0 errors
echo.
echo [2/4] Testing production build...
call npm run build

if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Build failed. Please fix errors before pushing to GitHub.
    pause
    exit /b 1
)

:: 4. Stage and commit all changes
echo.
echo [3/4] Staging and committing all project files...
git add .
git commit -m "Swastik Titans - Complete Release with 10 Benchmark Students, Netlify Cloud Sync, Defaulter Late Fine Engine and Theme Switcher"

:: 5. Prompt for GitHub Remote URL if not set
echo.
echo [4/4] Checking GitHub Remote origin...
git remote get-url origin >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo.
    echo ----------------------------------------------------------------
    echo  Please enter your GitHub Repository URL:
    echo  Example: https://github.com/your-username/swastik-titans.git
    echo ----------------------------------------------------------------
    set /p REPO_URL="Enter GitHub Repo URL: "
    if not "%REPO_URL%"=="" (
        git remote add origin %REPO_URL%
    )
)

:: 6. Push to GitHub main branch
echo.
echo Pushing code to GitHub main branch...
git push -u origin main

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ================================================================
    echo   SUCCESS! All project files have been pushed to GitHub!
    echo ================================================================
) else (
    echo.
    echo [NOTE] If this is your first push with an existing remote, try:
    echo        git push -u origin main --force
    echo.
)

pause

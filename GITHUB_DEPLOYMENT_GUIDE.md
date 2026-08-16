# 🐙 Swastik Titans — GitHub Deployment & Repository Setup Guide

Yeh guide aapko step-by-step batati hai ki **Swastik Titans** project ko **GitHub** par kaise upload/deploy karein aur automatic Netlify CI/CD connect karein.

---

## ⚡ Method 1: 1-Click Automated Push Script (Sabse Aasan)

Aapke project folder me ek automated batch script create kar di gayi hai:
📁 **`C:\Users\Vishwajeet\.gemini\antigravity\scratch\feeguard\push_to_github.bat`**

### Kaise Use Karein:
1. GitHub par jaakar ek new repository banayein: [https://github.com/new](https://github.com/new)
   - Repository Name: `swastik-titans`
   - Public ya Private select karein.
   - *"Initialize with README"* ko **UNCHECK** rehne dein.
   - **Create repository** par click karein aur apna Repo URL copy karein (e.g. `https://github.com/your-username/swastik-titans.git`).
2. Apne computer me **`push_to_github.bat`** par **Double-Click** karein.
3. Script aapse Repository URL mangegi — URL paste karke **Enter** daba dein!
4. Pura project automatically build hokar aapke GitHub repository par push ho jayega!

---

## 💻 Method 2: Manual Terminal / PowerShell Commands

Agar aap manually command line se push karna chahte hain:

### Step 1: Project Directory me PowerShell Open Karein
```powershell
cd C:\Users\Vishwajeet\.gemini\antigravity\scratch\feeguard
```

### Step 2: Git Initialize aur Commit Karein
```powershell
git init
git branch -M main
git add .
git commit -m "Initial Release of Swastik Titans Fee Portal"
```

### Step 3: Remote Repository Link Karein
*(Apna GitHub Username aur Repo Name replace karein)*:
```powershell
git remote add origin https://github.com/<YOUR_USERNAME>/swastik-titans.git
```

### Step 4: GitHub Par Push Karein
```powershell
git push -u origin main
```

---

## 🔄 Method 3: GitHub Se Netlify Ko Connect Karna (Auto-Deploy on Every Push)

Jab aapka code GitHub par chala jayega, toh aap Netlify ko GitHub se link kar sakte hain taaki jab bhi aap code me changes karke push karein, Netlify automatically live website ko update kar de:

1. [Netlify Dashboard](https://app.netlify.com) me login karein.
2. **"Add new site"** > **"Import an existing project"** par click karein.
3. **GitHub** option select karein aur authorize karein.
4. Apni repository **`swastik-titans`** choose karein.
5. Netlify `netlify.toml` file se sabhi settings automatically read kar lega:
   - **Build command**: `npm run build`
   - **Publish directory**: `dist`
   - **Functions directory**: `netlify/functions`
6. **"Deploy Site"** par click karein!

---

## 📂 Included Project Files for GitHub:
- [**`push_to_github.bat`**](file:///C:/Users/Vishwajeet/.gemini/antigravity/scratch/feeguard/push_to_github.bat): 1-click Windows push script.
- [**`.github/workflows/deploy.yml`**](file:///C:/Users/Vishwajeet/.gemini/antigravity/scratch/feeguard/.github/workflows/deploy.yml): Automated GitHub Actions CI/CD pipeline.
- [**`.gitignore`**](file:///C:/Users/Vishwajeet/.gemini/antigravity/scratch/feeguard/.gitignore): Excludes heavy `node_modules` and temporary files while keeping source code clean.
- [**`netlify.toml`**](file:///C:/Users/Vishwajeet/.gemini/antigravity/scratch/feeguard/netlify.toml): Serverless routing and headers configuration for Netlify.
- [**`deploy_to_netlify.bat`**](file:///C:/Users/Vishwajeet/.gemini/antigravity/scratch/feeguard/deploy_to_netlify.bat): Netlify upload script.

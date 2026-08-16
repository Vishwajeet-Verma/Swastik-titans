# 🚀 Swastik Titans - Netlify Complete Deployment Guide & Project Documentation

Welcome to the official deployment and operations documentation for **Swastik Titans: Automated Fee Collection, Risk Analysis & Student Self-Service Portal**.

This document contains everything you need to host this web application live on **Netlify** with permanent cloud database storage (`@netlify/blobs`), along with the complete directory of the 10 default benchmark students covering every institutional scenario.

---

## 📁 Project Overview & Important Credentials

- **Project Name**: Swastik Titans
- **Technology Stack**: React 18, Vite, Tailwind CSS, Lucide Icons, Recharts, Canvas-Confetti, PapaParse
- **Cloud Backend Engine**: Netlify Serverless Functions + Netlify Blobs (`@netlify/blobs`)
- **Admin Fixed Credentials**:
  - **Admin User ID**: `Vashu`
  - **Admin Password**: `123@123`
- **Build Output Directory**: `dist`
- **Serverless API Directory**: `netlify/functions`
- **Configuration File**: `netlify.toml`

---

## 🎓 10 Default Benchmark Students (Every Realistic Condition Included)

Every student has an active account on the platform with **Password: `password123`**:

| ID | Name | Course / Year | Condition / Scenario | Total Fee | Paid | Pending Dues | Late Fine | Due Date | Registered Email (Login ID) |
|---|---|---|---|---|---|---|---|---|---|
| **STU001** | Aarav Sharma | B.Tech CSE (3rd Yr) | 🟢 **100% Paid (Punctual)** | ₹80,000 | ₹80,000 | **₹0** | ₹0 | 10-Aug-2026 | `aarav.sharma@swastik.edu` |
| **STU002** | Priya Patel | MBA (2nd Yr) | 🔴 **Imminent Defaulter** (15 Days Overdue) | ₹85,000 | ₹25,000 | **₹60,000** | +₹600 | 01-Aug-2026 | `priya.patel@swastik.edu` |
| **STU003** | Rohan Gupta | B.Tech ME (4th Yr) | 🚨 **Critical Defaulter** (32 Days Overdue) | ₹80,000 | ₹0 | **₹80,000** | +₹1,450 | 15-Jul-2026 | `rohan.gupta@swastik.edu` |
| **STU004** | Ananya Verma | BCA (2nd Yr) | 🟡 **Due Soon** (Upcoming in 4 Days) | ₹60,000 | ₹30,000 | **₹30,000** | ₹0 | 20-Aug-2026 | `ananya.verma@swastik.edu` |
| **STU005** | Vikram Singh | MCA (1st Yr) | ⏱️ **Due Today** (Deadline 16-Aug) | ₹75,000 | ₹45,000 | **₹30,000** | ₹0 | 16-Aug-2026 | `vikram.singh@swastik.edu` |
| **STU006** | Sneha Reddy | B.Tech ECE (2nd Yr) | 🟠 **Moderate Risk** (Installment Plan, 7d left) | ₹75,000 | ₹35,000 | **₹40,000** | ₹0 | 23-Aug-2026 | `sneha.reddy@swastik.edu` |
| **STU007** | Mohit Chauhan | BCA (1st Yr) | 🌐 **Online Self-Registered** (Newly Enrolled) | ₹60,000 | ₹15,000 | **₹45,000** | ₹0 | 28-Aug-2026 | `mohit.chauhan@swastik.edu` |
| **STU008** | Pooja Deshmukh | B.Sc Data Science (2nd Yr) | 🏅 **Merit Scholarship Holder** (Consistent) | ₹50,000 | ₹35,000 | **₹15,000** | ₹0 | 25-Aug-2026 | `pooja.deshmukh@swastik.edu` |
| **STU009** | Kabir Mehta | B.Com Hons (1st Yr) | 🎒 **Fresher (Admission Stage)** | ₹45,000 | ₹20,000 | **₹25,000** | ₹0 | 22-Aug-2026 | `kabir.mehta@swastik.edu` |
| **STU010** | Tanvi Joshi | B.Tech IT (3rd Yr) | ⚠️ **Chronic Late Payer** (5 Days Overdue) | ₹75,000 | ₹35,000 | **₹40,000** | +₹100 | 11-Aug-2026 | `tanvi.joshi@swastik.edu` |

---

## 🛠️ Method 1: 1-Click Windows Deployment Script (Fastest)

Double-click the included batch script in your project root:
```text
C:\Users\Vishwajeet\.gemini\antigravity\scratch\feeguard\deploy_to_netlify.bat
```
This script will automatically:
1. Compile the production bundle with `npm run build`.
2. Connect to your Netlify account.
3. Deploy both frontend and `@netlify/blobs` serverless database backend to your Netlify live URL.

---

## 🛠️ Method 2: Deploy via GitHub (Automatic Updates on Push)

### Step 1: Open PowerShell in Project Directory
```powershell
cd C:\Users\Vishwajeet\.gemini\antigravity\scratch\feeguard
```

### Step 2: Initialize Git Repository
```powershell
git init
git add .
git commit -m "Deploy Swastik Titans to Netlify"
```

### Step 3: Push to your GitHub Account
1. Create a repository on [GitHub](https://github.com/new) named `swastik-titans`.
2. Push your code:
```powershell
git remote add origin https://github.com/<YOUR_USERNAME>/swastik-titans.git
git branch -M main
git push -u origin main
```

### Step 4: Connect to Netlify
1. Log in to [Netlify Dashboard](https://app.netlify.com).
2. Click **"Add new site"** > **"Import an existing project"** > Select **GitHub**.
3. Pick `swastik-titans`. Netlify will read `netlify.toml` automatically.
4. Click **"Deploy swastik-titans"**!

---

## 📦 Method 3: Drag & Drop Deploy (Fastest Manual Preview)

1. In your project folder, run:
   ```powershell
   npm run build
   ```
2. Open: **[https://app.netlify.com/drop](https://app.netlify.com/drop)**
3. Drag & drop the `dist` folder into Netlify.
4. Site is live immediately!

---

## ☁️ Netlify Blobs Cloud Storage Architecture

1. **Auto-Seeding**: When the site is first visited, `netlify/functions/students.js` creates the **`swastik-titans-students`** store in `@netlify/blobs` and seeds the 10 benchmark student records.
2. **Real-time Global Sync**:
   - Students registering or making UPI payments update the cloud blob immediately.
   - Admin adding, modifying, or deleting students updates the cloud database instantly.
   - Any visitor from any phone or PC accesses real-time synced data.

# 🚀 Quick Start Guide - Lublin Tour Guide

## How to View/Open the Project

### Step 1: Prerequisites Check
Make sure you have installed:
- ✅ Python 3.8+ (check with `python --version`)
- ✅ Node.js 16+ (check with `node --version`)
- ✅ PostgreSQL database running
- ✅ npm (comes with Node.js)

### Step 2: Database Setup
1. Open PostgreSQL (pgAdmin or command line)
2. Create the database:
```sql
CREATE DATABASE lublin_tour_guide;
```

### Step 3: Initial Setup (First Time Only)
Run the setup script to install all dependencies:
```bash
setup.bat
```

Or manually:
```bash
# Backend setup
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt

# Create .env file in backend folder with:
# SECRET_KEY=your-secret-key-here
# DATABASE_URL=postgresql://postgres:postgres@localhost:5432/lublin_tour_guide
# SMTP_SERVER=smtp.gmail.com
# SMTP_PORT=587
# EMAIL_USER=your-email@gmail.com
# EMAIL_PASSWORD=your-app-password

# Initialize database
python init_db.py

# Frontend setup
cd ..\frontend
npm install
```

### Step 4: Start the Application

**Option A: Using Batch Files (Easiest)**

1. **Open Terminal/Command Prompt 1** - Start Backend:
   ```bash
   start_backend.bat
   ```
   Wait until you see: `Running on http://127.0.0.1:5000`

2. **Open Terminal/Command Prompt 2** - Start Frontend:
   ```bash
   start_frontend.bat
   ```
   Wait until you see: `Local: http://localhost:3000`

**Option B: Manual Start**

1. **Terminal 1 - Backend:**
   ```bash
   cd backend
   venv\Scripts\activate
   python app.py
   ```

2. **Terminal 2 - Frontend:**
   ```bash
   cd frontend
   npm run dev
   ```

### Step 5: Open the Application

Once both servers are running, open your web browser and go to:

## 🌐 **http://localhost:3000**

Or double-click `LAUNCH_APP.html` for a quick access page.

---

## 📋 What You'll See

1. **Login/Register Page** - Create an account or login
2. **Home Page** - "Lublin tour guide" logo with search bar
3. **Sidebar Menu** - Click the ☰ icon to expand/collapse
4. **Navigation** - Browse Hotels, Restaurants, Attractions
5. **Maps & Directions** - Click any address to see map and get directions

---

## 🔧 Troubleshooting

**Backend won't start?**
- Check if PostgreSQL is running
- Verify database exists: `lublin_tour_guide`
- Check `.env` file exists in `backend` folder
- Make sure port 5000 is not in use

**Frontend won't start?**
- Run `npm install` in the `frontend` folder
- Check if port 3000 is not in use
- Make sure Node.js is installed

**Can't connect?**
- Make sure BOTH servers are running (backend on :5000, frontend on :3000)
- Check browser console for errors
- Verify CORS is enabled (already configured)

---

## 📞 Quick Links

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000/api
- **API Health Check**: http://localhost:5000/api/check-auth

---

**Need Help?** Check the full README.md for detailed documentation.








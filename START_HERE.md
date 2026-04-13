# 🚀 START THE APPLICATION

## Quick Start (Easiest Way)

### Option 1: Use the All-in-One Script
Double-click: **`start_app.bat`**

This will automatically:
- Start the backend server
- Start the frontend server  
- Open your browser to http://localhost:3000

---

### Option 2: Manual Start (Two Terminals)

**Terminal 1 - Backend:**
```powershell
cd C:\Users\Lenovo\Desktop\lublin_tour_guide_web\backend
python app.py
```
Wait for: `Running on http://127.0.0.1:5000`

**Terminal 2 - Frontend:**
```powershell
cd C:\Users\Lenovo\Desktop\lublin_tour_guide_web\frontend
npm run dev
```
Wait for: `Local: http://localhost:3000`

---

## ⚠️ Before Starting - Important!

### 1. Create `.env` file in `backend` folder:

Create a file named `.env` in the `backend` folder with this content:

```
SECRET_KEY=lublin-tour-guide-secret-key-2024
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/lublin_tour_guide
SMTP_SERVER=smtp.gmail.com
SMTP_PORT=587
EMAIL_USER=
EMAIL_PASSWORD=
```

**Note:** Replace `postgres:postgres` with your PostgreSQL username:password if different.

### 2. Make sure PostgreSQL is running and database exists:

```sql
CREATE DATABASE lublin_tour_guide;
```

### 3. Initialize the database (first time only):

```powershell
cd backend
python init_db.py
```

---

## 🌐 Access the Application

Once both servers are running, open your browser and go to:

# **http://localhost:3000**

---

## ✅ Check if Servers are Running

- **Backend**: http://localhost:5000/api/check-auth
- **Frontend**: http://localhost:3000

---

## 🆘 Troubleshooting

**Backend won't start?**
- Check PostgreSQL is running
- Verify database `lublin_tour_guide` exists
- Check `.env` file exists in `backend` folder
- Make sure port 5000 is not in use

**Frontend won't start?**
- Run `npm install` in `frontend` folder
- Check if port 3000 is not in use
- Make sure Node.js is installed

**Can't connect?**
- Make sure BOTH servers are running
- Check browser console (F12) for errors
- Verify you're using http://localhost:3000 (not 5000)

---

## 📝 Quick Commands

```powershell
# Start Backend
cd backend
python app.py

# Start Frontend (in new terminal)
cd frontend  
npm run dev

# Initialize Database (first time)
cd backend
python init_db.py
```








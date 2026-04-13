# Fix Database Connection Error (500 Error)

## Problem
The 500 error on `/api/register` is caused by database connection failure:
```
password authentication failed for user "postgres"
```

## Solution

### Step 1: Create `.env` file in `backend` folder

Create a file named `.env` (no extension) in the `backend` folder with your PostgreSQL credentials:

```
SECRET_KEY=lublin-tour-guide-secret-key-2024
DATABASE_URL=postgresql://YOUR_USERNAME:YOUR_PASSWORD@localhost:5432/lublin_tour_guide
SMTP_SERVER=smtp.gmail.com
SMTP_PORT=587
EMAIL_USER=
EMAIL_PASSWORD=
```

**Replace:**
- `YOUR_USERNAME` with your PostgreSQL username (usually `postgres`)
- `YOUR_PASSWORD` with your PostgreSQL password

### Step 2: Create the Database

Open PostgreSQL (pgAdmin or command line) and run:
```sql
CREATE DATABASE lublin_tour_guide;
```

### Step 3: Initialize Database Tables

Run this command:
```powershell
cd backend
python init_db.py
```

### Step 4: Restart Backend Server

Stop the current backend server and restart it:
```powershell
cd backend
python app.py
```

---

## Quick Fix Commands

```powershell
# 1. Create .env file (edit with your PostgreSQL password)
cd backend
# Create .env file manually with your credentials

# 2. Initialize database
python init_db.py

# 3. Restart backend
python app.py
```








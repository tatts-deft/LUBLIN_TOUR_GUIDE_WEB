@echo off
echo Setting up Lublin Tour Guide Application...
echo.

echo Installing backend dependencies...
cd backend
python -m pip install -r requirements.txt
cd ..

echo.
echo Installing frontend dependencies...
cd frontend
call npm install
cd ..

echo.
echo Initializing database...
cd backend
python init_db.py
cd ..

echo.
echo Setup complete!
echo.
echo To start the application:
echo 1. Start the backend: run start_backend.bat
echo 2. Start the frontend: run start_frontend.bat
echo 3. Open http://localhost:3000 in your browser
pause








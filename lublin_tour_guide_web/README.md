# Lublin Tour Guide Web Application

A comprehensive full-stack web application for exploring Lublin, Poland. Features hotel bookings, restaurant listings, attractions, real-time navigation, and interactive maps.

## Features

- 🔐 User Authentication (Login/Register)
- 🏨 Hotel Booking with Email Notifications
- 🍽️ Restaurant Listings
- 🎯 Attraction Discovery
- 🗺️ Interactive Maps with Navigation (Walking/Driving)
- 🔍 Search Functionality
- 📱 Responsive Design
- 🎨 Modern UI with Tailwind CSS

## Tech Stack

### Backend
- Python 3.8+
- Flask
- PostgreSQL
- Flask-SQLAlchemy
- Flask-Bcrypt
- Flask-CORS

### Frontend
- React 18
- React Router
- Tailwind CSS
- Leaflet (Maps)
- Axios
- Vite

## Quick Start (Windows)

1. **Run the setup script:**
   ```bash
   setup.bat
   ```
   This will install all dependencies and initialize the database.

2. **Start the backend:**
   ```bash
   start_backend.bat
   ```

3. **Start the frontend (in a new terminal):**
   ```bash
   start_frontend.bat
   ```

4. **Open your browser:**
   Navigate to `http://localhost:3000`

## Setup Instructions

### Prerequisites
- Python 3.8 or higher
- Node.js 16 or higher
- PostgreSQL database
- npm or yarn

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Create a virtual environment:
```bash
python -m venv venv
```

3. Activate the virtual environment:
- Windows:
```bash
venv\Scripts\activate
```
- Linux/Mac:
```bash
source venv/bin/activate
```

4. Install dependencies:
```bash
pip install -r requirements.txt
```

5. Set up PostgreSQL database:
```sql
CREATE DATABASE lublin_tour_guide;
```

6. Create a `.env` file in the backend directory:
```
SECRET_KEY=your-secret-key-here
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/lublin_tour_guide
SMTP_SERVER=smtp.gmail.com
SMTP_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
```

7. Initialize the database:
```bash
python init_db.py
```

8. Run the Flask application:
```bash
python app.py
```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The frontend will run on `http://localhost:3000`

## Usage

1. **Register/Login**: Create an account or login to access the application
2. **Home Page**: Use the search bar to find hotels, restaurants, or attractions
3. **Hotels**: Browse hotels and book your stay (you'll receive an email confirmation)
4. **Restaurants**: Explore dining options in Lublin
5. **Attractions**: Discover historical and cultural sites
6. **Navigation**: Click on any address to view the map and get directions (walking or driving)
7. **Sidebar**: Use the expandable sidebar menu to navigate between sections

## Access the Application

Once both servers are running:
- **Frontend**: Open `http://localhost:3000` in your browser
- **Backend API**: Available at `http://localhost:5000/api`
- **Quick Launch**: Open `LAUNCH_APP.html` in your browser for a quick access page

## Project Structure

```
lublin_tour_guide_web/
├── backend/
│   ├── app.py              # Flask application
│   ├── requirements.txt    # Python dependencies
│   └── .env.example        # Environment variables template
├── frontend/
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── pages/          # Page components
│   │   ├── services/       # API services
│   │   ├── App.jsx         # Main app component
│   │   └── main.jsx        # Entry point
│   ├── package.json        # Node dependencies
│   └── vite.config.js     # Vite configuration
└── README.md
```

## API Endpoints

### Authentication
- `POST /api/register` - Register new user
- `POST /api/login` - Login user
- `POST /api/logout` - Logout user
- `GET /api/check-auth` - Check authentication status

### Hotels
- `GET /api/hotels` - Get all hotels
- `GET /api/hotels/:id` - Get hotel by ID
- `POST /api/bookings` - Create hotel booking

### Restaurants
- `GET /api/restaurants` - Get all restaurants
- `GET /api/restaurants/:id` - Get restaurant by ID

### Attractions
- `GET /api/attractions` - Get all attractions
- `GET /api/attractions/:id` - Get attraction by ID

### Search
- `GET /api/search?q=query` - Search hotels, restaurants, and attractions

## Email Configuration

To enable email notifications for hotel bookings, configure your SMTP settings in the `.env` file. For Gmail, you'll need to:
1. Enable 2-factor authentication
2. Generate an app-specific password
3. Use that password in the `EMAIL_PASSWORD` field

## Development

### Running in Development Mode

Backend:
```bash
cd backend
python app.py
```

Frontend:
```bash
cd frontend
npm run dev
```

### Building for Production

Frontend:
```bash
cd frontend
npm run build
```

## License

This project is open source and available for educational purposes.

## Support

For issues or questions, please contact the development team.


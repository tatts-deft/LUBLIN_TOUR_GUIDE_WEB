from flask import Flask, request, jsonify, session
from flask_cors import CORS
from flask_bcrypt import Bcrypt
from flask_sqlalchemy import SQLAlchemy
from datetime import datetime, timedelta
import os
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from functools import wraps

app = Flask(__name__)
app.config['SECRET_KEY'] = os.environ.get('SECRET_KEY', 'your-secret-key-change-in-production')
app.config['SQLALCHEMY_DATABASE_URI'] = os.environ.get('DATABASE_URL', 'postgresql://postgres:postgres@localhost:5432/lublin_tour_guide')
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db = SQLAlchemy(app)
bcrypt = Bcrypt(app)
CORS(app, supports_credentials=True)

# Email configuration
SMTP_SERVER = os.environ.get('SMTP_SERVER', 'smtp.gmail.com')
SMTP_PORT = int(os.environ.get('SMTP_PORT', '587'))
EMAIL_USER = os.environ.get('EMAIL_USER', '')
EMAIL_PASSWORD = os.environ.get('EMAIL_PASSWORD', '')

# Database Models
class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password = db.Column(db.String(255), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class Hotel(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text)
    address = db.Column(db.String(300), nullable=False)
    latitude = db.Column(db.Float, nullable=False)
    longitude = db.Column(db.Float, nullable=False)
    price_per_night = db.Column(db.Float, nullable=False)
    rating = db.Column(db.Float, default=0.0)
    image_url = db.Column(db.String(500))

class Restaurant(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text)
    address = db.Column(db.String(300), nullable=False)
    latitude = db.Column(db.Float, nullable=False)
    longitude = db.Column(db.Float, nullable=False)
    cuisine_type = db.Column(db.String(100))
    rating = db.Column(db.Float, default=0.0)
    image_url = db.Column(db.String(500))

class Attraction(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text)
    address = db.Column(db.String(300), nullable=False)
    latitude = db.Column(db.Float, nullable=False)
    longitude = db.Column(db.Float, nullable=False)
    category = db.Column(db.String(100))
    rating = db.Column(db.Float, default=0.0)
    image_url = db.Column(db.String(500))

class Booking(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    hotel_id = db.Column(db.Integer, db.ForeignKey('hotel.id'), nullable=False)
    check_in = db.Column(db.Date, nullable=False)
    check_out = db.Column(db.Date, nullable=False)
    guests = db.Column(db.Integer, default=1)
    total_price = db.Column(db.Float, nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    user = db.relationship('User', backref=db.backref('bookings', lazy=True))
    hotel = db.relationship('Hotel', backref=db.backref('bookings', lazy=True))

# Authentication decorator
def login_required(f):
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if 'user_id' not in session:
            return jsonify({'error': 'Authentication required'}), 401
        return f(*args, **kwargs)
    return decorated_function

# Helper function to send email
def send_email(to_email, subject, body):
    try:
        if not EMAIL_USER or not EMAIL_PASSWORD:
            print(f"Email not configured. Would send to {to_email}: {subject}")
            return True
        
        msg = MIMEMultipart()
        msg['From'] = EMAIL_USER
        msg['To'] = to_email
        msg['Subject'] = subject
        msg.attach(MIMEText(body, 'html'))
        
        server = smtplib.SMTP(SMTP_SERVER, SMTP_PORT)
        server.starttls()
        server.login(EMAIL_USER, EMAIL_PASSWORD)
        server.send_message(msg)
        server.quit()
        return True
    except Exception as e:
        print(f"Error sending email: {str(e)}")
        return False

# Authentication Routes
@app.route('/api/register', methods=['POST'])
def register():
    data = request.json
    username = data.get('username')
    email = data.get('email')
    password = data.get('password')
    
    if not username or not email or not password:
        return jsonify({'error': 'All fields are required'}), 400
    
    if User.query.filter_by(username=username).first():
        return jsonify({'error': 'Username already exists'}), 400
    
    if User.query.filter_by(email=email).first():
        return jsonify({'error': 'Email already exists'}), 400
    
    hashed_password = bcrypt.generate_password_hash(password).decode('utf-8')
    user = User(username=username, email=email, password=hashed_password)
    db.session.add(user)
    db.session.commit()
    
    session['user_id'] = user.id
    return jsonify({'message': 'Registration successful', 'user': {'id': user.id, 'username': user.username, 'email': user.email}}), 201

@app.route('/api/login', methods=['POST'])
def login():
    data = request.json
    username = data.get('username')
    password = data.get('password')
    
    if not username or not password:
        return jsonify({'error': 'Username and password are required'}), 400
    
    user = User.query.filter_by(username=username).first()
    
    if user and bcrypt.check_password_hash(user.password, password):
        session['user_id'] = user.id
        return jsonify({'message': 'Login successful', 'user': {'id': user.id, 'username': user.username, 'email': user.email}}), 200
    
    return jsonify({'error': 'Invalid credentials'}), 401

@app.route('/api/logout', methods=['POST'])
def logout():
    session.pop('user_id', None)
    return jsonify({'message': 'Logout successful'}), 200

@app.route('/api/check-auth', methods=['GET'])
def check_auth():
    if 'user_id' in session:
        user = User.query.get(session['user_id'])
        if user:
            return jsonify({'authenticated': True, 'user': {'id': user.id, 'username': user.username, 'email': user.email}}), 200
    return jsonify({'authenticated': False}), 200

# Hotels Routes
@app.route('/api/hotels', methods=['GET'])
def get_hotels():
    hotels = Hotel.query.all()
    return jsonify([{
        'id': h.id,
        'name': h.name,
        'description': h.description,
        'address': h.address,
        'latitude': h.latitude,
        'longitude': h.longitude,
        'price_per_night': h.price_per_night,
        'rating': h.rating,
        'image_url': h.image_url
    } for h in hotels]), 200

@app.route('/api/hotels/<int:hotel_id>', methods=['GET'])
def get_hotel(hotel_id):
    hotel = Hotel.query.get_or_404(hotel_id)
    return jsonify({
        'id': hotel.id,
        'name': hotel.name,
        'description': hotel.description,
        'address': hotel.address,
        'latitude': hotel.latitude,
        'longitude': hotel.longitude,
        'price_per_night': hotel.price_per_night,
        'rating': hotel.rating,
        'image_url': hotel.image_url
    }), 200

# Restaurants Routes
@app.route('/api/restaurants', methods=['GET'])
def get_restaurants():
    restaurants = Restaurant.query.all()
    return jsonify([{
        'id': r.id,
        'name': r.name,
        'description': r.description,
        'address': r.address,
        'latitude': r.latitude,
        'longitude': r.longitude,
        'cuisine_type': r.cuisine_type,
        'rating': r.rating,
        'image_url': r.image_url
    } for r in restaurants]), 200

@app.route('/api/restaurants/<int:restaurant_id>', methods=['GET'])
def get_restaurant(restaurant_id):
    restaurant = Restaurant.query.get_or_404(restaurant_id)
    return jsonify({
        'id': restaurant.id,
        'name': restaurant.name,
        'description': restaurant.description,
        'address': restaurant.address,
        'latitude': restaurant.latitude,
        'longitude': restaurant.longitude,
        'cuisine_type': restaurant.cuisine_type,
        'rating': restaurant.rating,
        'image_url': restaurant.image_url
    }), 200

# Attractions Routes
@app.route('/api/attractions', methods=['GET'])
def get_attractions():
    attractions = Attraction.query.all()
    return jsonify([{
        'id': a.id,
        'name': a.name,
        'description': a.description,
        'address': a.address,
        'latitude': a.latitude,
        'longitude': a.longitude,
        'category': a.category,
        'rating': a.rating,
        'image_url': a.image_url
    } for a in attractions]), 200

@app.route('/api/attractions/<int:attraction_id>', methods=['GET'])
def get_attraction(attraction_id):
    attraction = Attraction.query.get_or_404(attraction_id)
    return jsonify({
        'id': attraction.id,
        'name': attraction.name,
        'description': attraction.description,
        'address': attraction.address,
        'latitude': attraction.latitude,
        'longitude': attraction.longitude,
        'category': attraction.category,
        'rating': attraction.rating,
        'image_url': attraction.image_url
    }), 200

# Bookings Routes
@app.route('/api/bookings', methods=['POST'])
@login_required
def create_booking():
    data = request.json
    hotel_id = data.get('hotel_id')
    check_in = data.get('check_in')
    check_out = data.get('check_out')
    guests = data.get('guests', 1)
    
    if not hotel_id or not check_in or not check_out:
        return jsonify({'error': 'Missing required fields'}), 400
    
    hotel = Hotel.query.get_or_404(hotel_id)
    check_in_date = datetime.strptime(check_in, '%Y-%m-%d').date()
    check_out_date = datetime.strptime(check_out, '%Y-%m-%d').date()
    nights = (check_out_date - check_in_date).days
    total_price = hotel.price_per_night * nights * guests
    
    booking = Booking(
        user_id=session['user_id'],
        hotel_id=hotel_id,
        check_in=check_in_date,
        check_out=check_out_date,
        guests=guests,
        total_price=total_price
    )
    db.session.add(booking)
    db.session.commit()
    
    # Send email notification
    user = User.query.get(session['user_id'])
    email_body = f"""
    <html>
        <body>
            <h2>Hotel Booking Confirmation</h2>
            <p>Dear {user.username},</p>
            <p>Your booking has been confirmed!</p>
            <p><strong>Hotel:</strong> {hotel.name}</p>
            <p><strong>Address:</strong> {hotel.address}</p>
            <p><strong>Check-in:</strong> {check_in_date}</p>
            <p><strong>Check-out:</strong> {check_out_date}</p>
            <p><strong>Guests:</strong> {guests}</p>
            <p><strong>Total Price:</strong> ${total_price:.2f}</p>
            <p>Thank you for choosing Lublin Tour Guide!</p>
        </body>
    </html>
    """
    send_email(user.email, 'Hotel Booking Confirmation', email_body)
    
    return jsonify({
        'message': 'Booking created successfully',
        'booking': {
            'id': booking.id,
            'hotel_name': hotel.name,
            'check_in': str(check_in_date),
            'check_out': str(check_out_date),
            'guests': guests,
            'total_price': total_price
        }
    }), 201

@app.route('/api/bookings', methods=['GET'])
@login_required
def get_user_bookings():
    bookings = Booking.query.filter_by(user_id=session['user_id']).all()
    return jsonify([{
        'id': b.id,
        'hotel_name': b.hotel.name,
        'hotel_address': b.hotel.address,
        'check_in': str(b.check_in),
        'check_out': str(b.check_out),
        'guests': b.guests,
        'total_price': b.total_price,
        'created_at': b.created_at.isoformat()
    } for b in bookings]), 200

# Search Route
@app.route('/api/search', methods=['GET'])
def search():
    query = request.args.get('q', '').lower()
    results = {
        'hotels': [],
        'restaurants': [],
        'attractions': []
    }
    
    if query:
        hotels = Hotel.query.filter(Hotel.name.ilike(f'%{query}%')).all()
        restaurants = Restaurant.query.filter(Restaurant.name.ilike(f'%{query}%')).all()
        attractions = Attraction.query.filter(Attraction.name.ilike(f'%{query}%')).all()
        
        results['hotels'] = [{'id': h.id, 'name': h.name, 'address': h.address} for h in hotels]
        results['restaurants'] = [{'id': r.id, 'name': r.name, 'address': r.address} for r in restaurants]
        results['attractions'] = [{'id': a.id, 'name': a.name, 'address': a.address} for a in attractions]
    
    return jsonify(results), 200

if __name__ == '__main__':
    app.run(debug=True, port=5000)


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
from dotenv import load_dotenv
import stripe

# Load environment variables from .env file
env_path = os.path.join(os.path.dirname(__file__), '.env')
load_dotenv(env_path)

app = Flask(__name__)
app.config['SECRET_KEY'] = os.environ.get('SECRET_KEY', 'your-secret-key-change-in-production')
# Get DATABASE_URL from environment (Render provides this)
database_url = os.environ.get('DATABASE_URL', 'postgresql://postgres:postgres@localhost:5432/lublin_tour_guide')
# Handle Render's postgres:// format by converting to postgresql://
if database_url.startswith('postgres://'):
    database_url = database_url.replace('postgres://', 'postgresql://', 1)
app.config['SQLALCHEMY_DATABASE_URI'] = database_url
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db = SQLAlchemy(app)
bcrypt = Bcrypt(app)
CORS(app, supports_credentials=True)

# Email configuration
SMTP_SERVER = os.environ.get('SMTP_SERVER', 'smtp.gmail.com')
SMTP_PORT = int(os.environ.get('SMTP_PORT', '587'))
EMAIL_USER = os.environ.get('EMAIL_USER', '')
EMAIL_PASSWORD = os.environ.get('EMAIL_PASSWORD', '')

# Stripe configuration (optional - only needed for payment features)
STRIPE_SECRET_KEY = os.environ.get('STRIPE_SECRET_KEY', '')
STRIPE_CONFIGURED = False
if STRIPE_SECRET_KEY and STRIPE_SECRET_KEY.strip():
    try:
        stripe.api_key = STRIPE_SECRET_KEY.strip()
        STRIPE_CONFIGURED = True
        print(f"[INFO] Stripe API key configured: {STRIPE_SECRET_KEY[:20]}...")
    except Exception as e:
        print(f"[ERROR] Failed to configure Stripe: {str(e)}")
        STRIPE_CONFIGURED = False
else:
    print("[WARNING] STRIPE_SECRET_KEY not found in environment variables")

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
    payment_method = db.Column(db.String(50), default='card')  # card, bank_transfer, blik, cash_on_arrival
    payment_status = db.Column(db.String(50), default='pending')  # pending, completed, failed
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    user = db.relationship('User', backref=db.backref('bookings', lazy=True))
    hotel = db.relationship('Hotel', backref=db.backref('bookings', lazy=True))

class Review(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    username = db.Column(db.String(80), nullable=False)  # Store username for display
    rating = db.Column(db.Integer, nullable=False)  # 1-5 stars
    comment = db.Column(db.Text, nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    # Optional: Link to specific entity being reviewed
    attraction_id = db.Column(db.Integer, db.ForeignKey('attraction.id'), nullable=True)
    hotel_id = db.Column(db.Integer, db.ForeignKey('hotel.id'), nullable=True)
    restaurant_id = db.Column(db.Integer, db.ForeignKey('restaurant.id'), nullable=True)
    user = db.relationship('User', backref=db.backref('reviews', lazy=True))
    attraction = db.relationship('Attraction', backref=db.backref('reviews', lazy=True))
    hotel = db.relationship('Hotel', backref=db.backref('reviews', lazy=True))
    restaurant = db.relationship('Restaurant', backref=db.backref('reviews', lazy=True))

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
            print(f"[WARNING] EMAIL NOT CONFIGURED: Email credentials (EMAIL_USER and EMAIL_PASSWORD) are not set in .env file")
            print(f"          Would send email to: {to_email}")
            print(f"          Subject: {subject}")
            print(f"          To configure email, add EMAIL_USER and EMAIL_PASSWORD to backend/.env file")
            return False
        
        print(f"[INFO] Attempting to send email to {to_email}...")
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
        print(f"[SUCCESS] Email sent successfully to {to_email}")
        return True
    except smtplib.SMTPAuthenticationError as e:
        print(f"[ERROR] Email authentication failed: {str(e)}")
        print(f"[HINT] Check that EMAIL_USER and EMAIL_PASSWORD are correct in .env file")
        return False
    except smtplib.SMTPException as e:
        print(f"[ERROR] SMTP error sending email: {str(e)}")
        return False
    except Exception as e:
        print(f"[ERROR] Error sending email: {str(e)}")
        print(f"[ERROR TYPE] Error type: {type(e).__name__}")
        return False

# Authentication Routes
@app.route('/api/register', methods=['POST'])
def register():
    try:
        data = request.json
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        
        username = data.get('username', '').strip()
        email = data.get('email', '').strip()
        password = data.get('password', '')
        
        if not username or not email or not password:
            return jsonify({'error': 'All fields are required'}), 400
        
        # Validate email format
        if '@' not in email or '.' not in email.split('@')[1]:
            return jsonify({'error': 'Please enter a valid email address'}), 400
        
        # Validate password length
        if len(password) < 6:
            return jsonify({'error': 'Password must be at least 6 characters long'}), 400
        
        # Check for existing username
        if User.query.filter_by(username=username).first():
            return jsonify({'error': 'Username already exists. Please choose another username.'}), 400
        
        # Check for existing email
        if User.query.filter_by(email=email).first():
            return jsonify({'error': 'Email already exists. Please use a different email or log in.'}), 400
        
        # Create new user
        hashed_password = bcrypt.generate_password_hash(password).decode('utf-8')
        user = User(username=username, email=email, password=hashed_password)
        db.session.add(user)
        db.session.commit()
        
        # Set session
        session['user_id'] = user.id
        
        print(f"[DEBUG] User registered successfully: {username} (ID: {user.id})")
        
        return jsonify({
            'message': 'Registration successful',
            'user': {
                'id': user.id,
                'username': user.username,
                'email': user.email,
                'created_at': user.created_at.isoformat() if user.created_at else None
            },
            'is_new_user': True
        }), 201
    except Exception as e:
        db.session.rollback()
        print(f"[ERROR] Registration error: {str(e)}")
        import traceback
        traceback.print_exc()
        error_message = 'Registration failed. Please try again.'
        if 'unique constraint' in str(e).lower() or 'already exists' in str(e).lower():
            if 'username' in str(e).lower():
                error_message = 'Username already exists. Please choose another username.'
            elif 'email' in str(e).lower():
                error_message = 'Email already exists. Please use a different email.'
        return jsonify({'error': error_message}), 500

@app.route('/api/login', methods=['POST'])
def login():
    try:
        # Check request content type
        if not request.is_json:
            return jsonify({'error': 'Content-Type must be application/json'}), 400
            
        data = request.json
        if not data:
            return jsonify({'error': 'No data provided'}), 400
            
        username = data.get('username', '').strip()
        password = data.get('password', '')
        
        if not username or not password:
            return jsonify({'error': 'Username and password are required'}), 400
        
        # Query user from database with error handling
        try:
            user = User.query.filter_by(username=username).first()
        except Exception as db_error:
            print(f"[ERROR] Database query error: {str(db_error)}")
            import traceback
            traceback.print_exc()
            return jsonify({'error': 'Database connection error. Please try again.'}), 500
        
        if not user:
            return jsonify({'error': 'Invalid username or password'}), 401
        
        # Verify password with error handling
        try:
            password_valid = bcrypt.check_password_hash(user.password, password)
        except Exception as bcrypt_error:
            print(f"[ERROR] Password check error: {str(bcrypt_error)}")
            import traceback
            traceback.print_exc()
            return jsonify({'error': 'Authentication error. Please try again.'}), 500
        
        if not password_valid:
            return jsonify({'error': 'Invalid username or password'}), 401
        
        # Set session with error handling
        try:
            session['user_id'] = user.id
        except Exception as session_error:
            print(f"[ERROR] Session error: {str(session_error)}")
            import traceback
            traceback.print_exc()
            return jsonify({'error': 'Session error. Please try again.'}), 500
        
        # Check if user is new (registered in last 5 minutes or has no bookings/reviews)
        is_new_user = False
        try:
            if user.created_at:
                time_since_registration = datetime.utcnow() - user.created_at
                if time_since_registration < timedelta(minutes=5):
                    is_new_user = True
                # Also check if user has any activity
                if not is_new_user:
                    try:
                        booking_count = Booking.query.filter_by(user_id=user.id).count()
                        review_count = Review.query.filter_by(user_id=user.id).count()
                        if booking_count == 0 and review_count == 0:
                            is_new_user = True
                    except Exception as activity_error:
                        print(f"[WARNING] Error checking user activity: {str(activity_error)}")
                        # Default to not new if we can't check
                        is_new_user = False
        except Exception as new_user_error:
            print(f"[WARNING] Error determining if user is new: {str(new_user_error)}")
            is_new_user = False
        
        # Prepare response with safe data handling
        try:
            user_data = {
                'id': user.id,
                'username': user.username,
                'email': user.email if user.email else '',
                'created_at': user.created_at.isoformat() if user.created_at else None
            }
        except Exception as data_error:
            print(f"[WARNING] Error preparing user data: {str(data_error)}")
            user_data = {
                'id': user.id,
                'username': user.username,
                'email': '',
                'created_at': None
            }
        
        return jsonify({
            'message': 'Login successful',
            'user': user_data,
            'is_new_user': is_new_user
        }), 200
    
    except Exception as e:
        print(f"[ERROR] Login error: {str(e)}")
        import traceback
        traceback.print_exc()
        # Return more user-friendly error message
        error_message = 'Login failed. Please check your credentials and try again.'
        if 'database' in str(e).lower() or 'connection' in str(e).lower():
            error_message = 'Database connection error. Please try again later.'
        elif 'session' in str(e).lower():
            error_message = 'Session error. Please try again.'
        return jsonify({'error': error_message}), 500

@app.route('/api/logout', methods=['POST'])
def logout():
    session.pop('user_id', None)
    return jsonify({'message': 'Logout successful'}), 200

@app.route('/api/check-auth', methods=['GET'])
def check_auth():
    try:
        if 'user_id' in session:
            user = User.query.get(session['user_id'])
            if user:
                # Check if user is new (no activity yet)
                try:
                    is_new_user = False
                    booking_count = Booking.query.filter_by(user_id=user.id).count()
                    review_count = Review.query.filter_by(user_id=user.id).count()
                    if booking_count == 0 and review_count == 0:
                        if user.created_at:
                            time_since_registration = datetime.utcnow() - user.created_at
                            # Consider new if registered within last hour or has no activity
                            if time_since_registration < timedelta(hours=1):
                                is_new_user = True
                    
                    return jsonify({
                        'authenticated': True,
                        'user': {
                            'id': user.id,
                            'username': user.username,
                            'email': user.email,
                            'created_at': user.created_at.isoformat() if user.created_at else None
                        },
                        'is_new_user': is_new_user
                    }), 200
                except Exception as e:
                    print(f"[WARNING] Error checking user activity in check_auth: {str(e)}")
                    # Return authenticated even if we can't check activity
                    return jsonify({
                        'authenticated': True,
                        'user': {
                            'id': user.id,
                            'username': user.username,
                            'email': user.email,
                            'created_at': user.created_at.isoformat() if user.created_at else None
                        },
                        'is_new_user': False
                    }), 200
        return jsonify({'authenticated': False}), 200
    except Exception as e:
        print(f"[ERROR] check_auth error: {str(e)}")
        return jsonify({'authenticated': False, 'error': str(e)}), 200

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

# Payment Routes
@app.route('/api/create-payment-intent', methods=['POST'])
@login_required
def create_payment_intent():
    try:
        data = request.json
        hotel_id = data.get('hotel_id')
        check_in = data.get('check_in')
        check_out = data.get('check_out')
        guests = data.get('guests', 1)
        payment_method_type = data.get('payment_method', 'card')  # card or payment_link
        
        if not hotel_id or not check_in or not check_out:
            return jsonify({'error': 'Missing required fields'}), 400
        
        hotel = Hotel.query.get_or_404(hotel_id)
        check_in_date = datetime.strptime(check_in, '%Y-%m-%d').date()
        check_out_date = datetime.strptime(check_out, '%Y-%m-%d').date()
        nights = (check_out_date - check_in_date).days
        total_price = hotel.price_per_night * nights * guests
        
        user = User.query.get(session['user_id'])
        
        # Create payment intent with Stripe (amount in cents)
        amount_cents = int(total_price * 100)
        
        # For card payments, create a Payment Link (hosted checkout)
        if payment_method_type == 'card' or payment_method_type == 'payment_link':
            # Check if Stripe is properly configured
            if not STRIPE_CONFIGURED or not STRIPE_SECRET_KEY or not stripe.api_key:
                print(f"[ERROR] Stripe not configured - STRIPE_CONFIGURED: {STRIPE_CONFIGURED}, KEY_EXISTS: {bool(STRIPE_SECRET_KEY)}, API_KEY_SET: {bool(stripe.api_key)}")
                return jsonify({
                    'error': 'Stripe is not configured. Please set STRIPE_SECRET_KEY in your .env file and restart the backend server.'
                }), 500
            
            try:
                # Get frontend URL for Stripe redirects (adjust in production)
                frontend_url = os.environ.get('FRONTEND_URL', 'http://localhost:3001')
                
                # Create a Payment Link (Checkout Session) for hosted payment page
                checkout_session = stripe.checkout.Session.create(
                    payment_method_types=['card'],
                    line_items=[{
                        'price_data': {
                            'currency': 'pln',
                            'product_data': {
                                'name': f'Hotel Booking: {hotel.name}',
                                'description': f'Check-in: {check_in}, Check-out: {check_out}, Guests: {guests}, Nights: {nights}'
                            },
                            'unit_amount': amount_cents,
                        },
                        'quantity': 1,
                    }],
                    mode='payment',
                    success_url=f'{frontend_url}/payment-success?session_id={{CHECKOUT_SESSION_ID}}',
                    cancel_url=f'{frontend_url}/payment',
                    metadata={
                        'hotel_id': str(hotel_id),
                        'user_id': str(session['user_id']),
                        'check_in': check_in,
                        'check_out': check_out,
                        'guests': str(guests),
                        'total_price': str(total_price)
                    },
                    customer_email=user.email if user else None
                )
                
                return jsonify({
                    'paymentLink': checkout_session.url,
                    'amount': total_price,
                    'hotel': {
                        'id': hotel.id,
                        'name': hotel.name,
                        'address': hotel.address
                    },
                    'booking': {
                        'check_in': check_in,
                        'check_out': check_out,
                        'guests': guests,
                        'nights': nights
                    }
                }), 200
            except Exception as stripe_error:
                print(f"[ERROR] Stripe Payment Link creation error: {str(stripe_error)}")
                import traceback
                traceback.print_exc()
                # Check if error is due to missing Stripe configuration
                if not STRIPE_SECRET_KEY or not stripe.api_key:
                    return jsonify({
                        'error': 'Stripe is not configured. Please set STRIPE_SECRET_KEY in your .env file.'
                    }), 500
                # Fallback to PaymentIntent for inline card form
                try:
                    intent = stripe.PaymentIntent.create(
                        amount=amount_cents,
                        currency='pln',
                        metadata={
                            'hotel_id': hotel_id,
                            'user_id': session['user_id'],
                            'check_in': check_in,
                            'check_out': check_out,
                            'guests': guests,
                            'total_price': str(total_price)
                        }
                    )
                    
                    return jsonify({
                        'clientSecret': intent.client_secret,
                        'amount': total_price,
                        'hotel': {
                            'id': hotel.id,
                            'name': hotel.name,
                            'address': hotel.address
                        },
                        'booking': {
                            'check_in': check_in,
                            'check_out': check_out,
                            'guests': guests,
                            'nights': nights
                        }
                    }), 200
                except Exception as fallback_error:
                    print(f"[ERROR] PaymentIntent fallback also failed: {str(fallback_error)}")
                    return jsonify({
                        'error': f'Payment processing failed: {str(fallback_error)}'
                    }), 500
        else:
            # For other payment methods, just return booking info
            return jsonify({
                'amount': total_price,
                'hotel': {
                    'id': hotel.id,
                    'name': hotel.name,
                    'address': hotel.address
                },
                'booking': {
                    'check_in': check_in,
                    'check_out': check_out,
                    'guests': guests,
                    'nights': nights
                }
            }), 200
    except Exception as e:
        import traceback
        print(f"Error creating payment intent: {str(e)}")
        print(traceback.format_exc())
        return jsonify({'error': str(e)}), 500

@app.route('/api/payment-success', methods=['GET'])
@login_required
def payment_success():
    """Handle Stripe Checkout Session success callback"""
    try:
        # Check if Stripe is properly configured
        if not STRIPE_CONFIGURED or not STRIPE_SECRET_KEY or not stripe.api_key:
            return jsonify({
                'error': 'Stripe is not configured. Please set STRIPE_SECRET_KEY in your .env file and restart the backend server.'
            }), 500
        
        session_id = request.args.get('session_id')
        if not session_id:
            return jsonify({'error': 'Session ID required'}), 400
        
        # Retrieve the checkout session
        checkout_session = stripe.checkout.Session.retrieve(session_id)
        
        if checkout_session.payment_status != 'paid':
            return jsonify({'error': 'Payment not completed'}), 400
        
        # Extract booking details from metadata
        hotel_id = int(checkout_session.metadata.get('hotel_id'))
        check_in = checkout_session.metadata.get('check_in')
        check_out = checkout_session.metadata.get('check_out')
        guests = int(checkout_session.metadata.get('guests', 1))
        total_price = float(checkout_session.metadata.get('total_price'))
        
        hotel = Hotel.query.get_or_404(hotel_id)
        check_in_date = datetime.strptime(check_in, '%Y-%m-%d').date()
        check_out_date = datetime.strptime(check_out, '%Y-%m-%d').date()
        
        # Check if booking already exists
        existing_booking = Booking.query.filter_by(
            user_id=session['user_id'],
            hotel_id=hotel_id,
            check_in=check_in_date,
            check_out=check_out_date
        ).first()
        
        if existing_booking:
            # Update existing booking payment status
            existing_booking.payment_method = 'card'
            existing_booking.payment_status = 'completed'
            db.session.commit()
            booking = existing_booking
        else:
            # Create new booking
            booking = Booking(
                user_id=session['user_id'],
                hotel_id=hotel_id,
                check_in=check_in_date,
                check_out=check_out_date,
                guests=guests,
                total_price=total_price,
                payment_method='card',
                payment_status='completed'
            )
            db.session.add(booking)
            db.session.commit()
        
        # Send confirmation email
        user = User.query.get(session['user_id'])
        payment_reference = session_id
        
        email_body = f"""
        <html>
            <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
                <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
                    <h2 style="color: #2563eb;">Hotel Booking Confirmation & Receipt</h2>
                    <p>Dear {user.username},</p>
                    <p>Your booking has been confirmed and payment processed successfully!</p>
                    
                    <div style="background-color: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
                        <h3 style="margin-top: 0;">Booking Details</h3>
                        <p><strong>Hotel:</strong> {hotel.name}</p>
                        <p><strong>Address:</strong> {hotel.address}</p>
                        <p><strong>Check-in:</strong> {check_in_date}</p>
                        <p><strong>Check-out:</strong> {check_out_date}</p>
                        <p><strong>Number of Nights:</strong> {(check_out_date - check_in_date).days}</p>
                        <p><strong>Guests:</strong> {guests}</p>
                        <hr style="border: 1px solid #ddd; margin: 15px 0;">
                        <p style="font-size: 18px; font-weight: bold; color: #2563eb;">
                            <strong>Total Paid:</strong> {total_price:.2f} PLN
                        </p>
                        <p><strong>Payment Method:</strong> Card (Stripe)</p>
                        <p><strong>Payment Status:</strong> Completed</p>
                        <p><strong>Payment Reference:</strong> {session_id}</p>
                        <p><strong>Booking ID:</strong> {booking.id}</p>
                    </div>
                    
                    <p>Thank you for choosing Lublin Tour Guide! We look forward to hosting you.</p>
                    <p>Best regards,<br>The Lublin Tour Guide Team</p>
                </div>
            </body>
        </html>
        """
        email_sent = send_email(user.email, 'Hotel Booking Confirmation & Receipt', email_body)
        if not email_sent:
            print(f"[WARNING] Booking confirmed but email could not be sent to {user.email}")
        
        return jsonify({
            'message': 'Payment confirmed and booking created successfully',
            'booking': {
                'id': booking.id,
                'hotel_name': hotel.name,
                'check_in': str(check_in_date),
                'check_out': str(check_out_date),
                'guests': guests,
                'total_price': total_price,
                'payment_method': 'card',
                'payment_status': 'completed'
            }
        }), 200
    except Exception as e:
        db.session.rollback()
        print(f"[ERROR] Payment success error: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500

@app.route('/api/confirm-payment', methods=['POST'])
@login_required
def confirm_payment():
    try:
        data = request.json
        payment_intent_id = data.get('payment_intent_id')
        payment_method = data.get('payment_method', 'card')
        
        # Handle Stripe card payments
        if payment_method == 'card' or payment_intent_id:
            if not payment_intent_id:
                return jsonify({'error': 'Payment intent ID required for card payments'}), 400
            
            # Check if Stripe is properly configured
            if not STRIPE_CONFIGURED or not STRIPE_SECRET_KEY or not stripe.api_key:
                return jsonify({
                    'error': 'Stripe is not configured. Please set STRIPE_SECRET_KEY in your .env file and restart the backend server.'
                }), 500
            
            # Retrieve payment intent from Stripe
            intent = stripe.PaymentIntent.retrieve(payment_intent_id)
            
            if intent.status != 'succeeded':
                return jsonify({'error': 'Payment not succeeded'}), 400
            
            # Extract booking details from metadata
            hotel_id = int(intent.metadata.get('hotel_id'))
            check_in = intent.metadata.get('check_in')
            check_out = intent.metadata.get('check_out')
            guests = int(intent.metadata.get('guests', 1))
            total_price = float(intent.metadata.get('total_price'))
            
            hotel = Hotel.query.get_or_404(hotel_id)
            check_in_date = datetime.strptime(check_in, '%Y-%m-%d').date()
            check_out_date = datetime.strptime(check_out, '%Y-%m-%d').date()
            
            # Create booking
            booking = Booking(
                user_id=session['user_id'],
                hotel_id=hotel_id,
                check_in=check_in_date,
                check_out=check_out_date,
                guests=guests,
                total_price=total_price,
                payment_method='card',
                payment_status='completed'
            )
            db.session.add(booking)
            db.session.commit()
            
            payment_reference = payment_intent_id
        else:
            # Handle alternative payment methods (bank_transfer, blik, cash_on_arrival)
            hotel_id = data.get('hotel_id')
            check_in = data.get('check_in')
            check_out = data.get('check_out')
            guests = data.get('guests', 1)
            total_price = data.get('total_price')
            
            if not all([hotel_id, check_in, check_out, total_price]):
                return jsonify({'error': 'Missing booking details'}), 400
            
            hotel = Hotel.query.get_or_404(hotel_id)
            check_in_date = datetime.strptime(check_in, '%Y-%m-%d').date()
            check_out_date = datetime.strptime(check_out, '%Y-%m-%d').date()
            
            # Set payment status based on method
            if payment_method == 'cash_on_arrival':
                payment_status = 'pending'
            else:  # bank_transfer or blik
                payment_status = 'pending'
            
            # Create booking
            booking = Booking(
                user_id=session['user_id'],
                hotel_id=hotel_id,
                check_in=check_in_date,
                check_out=check_out_date,
                guests=guests,
                total_price=total_price,
                payment_method=payment_method,
                payment_status=payment_status
            )
            db.session.add(booking)
            db.session.commit()
            
            payment_reference = f"BOOKING-{booking.id}"
        
        # Send confirmation email with receipt
        user = User.query.get(session['user_id'])
        
        # Prepare payment instructions based on method
        payment_info = ""
        if payment_method == 'bank_transfer':
            payment_info = f"""
            <div style="background-color: #fff3cd; padding: 15px; border-radius: 8px; margin: 15px 0; border-left: 4px solid #ffc107;">
                <h4 style="margin-top: 0; color: #856404;">Payment Instructions - Bank Transfer</h4>
                <p><strong>Please transfer the amount to:</strong></p>
                <p>Bank: PKO Bank Polski<br>
                Account Number: PL 12 1234 5678 9012 3456 7890 1234<br>
                Account Holder: Lublin Tour Guide<br>
                Reference: BOOKING-{booking.id}</p>
                <p><strong>Amount to Pay:</strong> {total_price:.2f} PLN</p>
                <p><strong>Your booking will be confirmed once payment is received.</strong></p>
            </div>
            """
        elif payment_method == 'blik':
            payment_info = f"""
            <div style="background-color: #d1ecf1; padding: 15px; border-radius: 8px; margin: 15px 0; border-left: 4px solid #0dcaf0;">
                <h4 style="margin-top: 0; color: #0c5460;">Payment Instructions - BLIK</h4>
                <p><strong>Please use BLIK to pay:</strong></p>
                <p>1. Open your banking app<br>
                2. Select BLIK payment<br>
                3. Enter BLIK code: <strong style="font-size: 18px;">{str(booking.id).zfill(6)}</strong><br>
                4. Confirm payment of {total_price:.2f} PLN</p>
                <p><strong>Your booking will be confirmed once payment is received.</strong></p>
            </div>
            """
        elif payment_method == 'cash_on_arrival':
            payment_info = f"""
            <div style="background-color: #d4edda; padding: 15px; border-radius: 8px; margin: 15px 0; border-left: 4px solid #28a745;">
                <h4 style="margin-top: 0; color: #155724;">Payment - Cash on Arrival</h4>
                <p><strong>You will pay at the hotel upon arrival.</strong></p>
                <p>Please bring cash payment of <strong>{total_price:.2f} PLN</strong> when you check in.</p>
                <p>Your booking is confirmed. You will receive final confirmation upon check-in.</p>
            </div>
            """
        
        email_body = f"""
        <html>
            <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
                <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
                    <h2 style="color: #2563eb;">Hotel Booking Confirmation</h2>
                    <p>Dear {user.username},</p>
                    <p>Your booking has been {'confirmed and payment processed successfully!' if payment_method == 'card' else 'confirmed!'}</p>
                    
                    <div style="background-color: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
                        <h3 style="margin-top: 0;">Booking Details</h3>
                        <p><strong>Hotel:</strong> {hotel.name}</p>
                        <p><strong>Address:</strong> {hotel.address}</p>
                        <p><strong>Check-in:</strong> {check_in_date}</p>
                        <p><strong>Check-out:</strong> {check_out_date}</p>
                        <p><strong>Number of Nights:</strong> {(check_out_date - check_in_date).days}</p>
                        <p><strong>Guests:</strong> {guests}</p>
                        <hr style="border: 1px solid #ddd; margin: 15px 0;">
                        <p style="font-size: 18px; font-weight: bold; color: #2563eb;">
                            <strong>Total Amount:</strong> {total_price:.2f} PLN
                        </p>
                        <p><strong>Payment Method:</strong> {payment_method.replace('_', ' ').title()}</p>
                        <p><strong>Payment Status:</strong> {booking.payment_status.title()}</p>
                        <p><strong>Booking ID:</strong> {booking.id}</p>
                        <p><strong>Reference:</strong> {payment_reference}</p>
                    </div>
                    
                    {payment_info}
                    
                    <p>Thank you for choosing Lublin Tour Guide! We look forward to hosting you.</p>
                    <p>Best regards,<br>The Lublin Tour Guide Team</p>
                </div>
            </body>
        </html>
        """
        email_sent = send_email(user.email, 'Hotel Booking Confirmation', email_body)
        if not email_sent:
            print(f"[WARNING] Booking confirmed but email could not be sent to {user.email}")
            print(f"   Booking ID: {booking.id} - User can view booking in 'My Bookings' page")
        
        return jsonify({
            'message': 'Booking created successfully',
            'booking': {
                'id': booking.id,
                'hotel_name': hotel.name,
                'check_in': str(check_in_date),
                'check_out': str(check_out_date),
                'guests': guests,
                'total_price': total_price,
                'payment_method': payment_method,
                'payment_status': booking.payment_status,
                'payment_reference': payment_reference
            }
        }), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

# Bookings Routes (kept for backward compatibility, but payment should be used)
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
            <p><strong>Total Price:</strong> {total_price:.2f} PLN</p>
            <p>Thank you for choosing Lublin Tour Guide!</p>
        </body>
    </html>
    """
    email_sent = send_email(user.email, 'Hotel Booking Confirmation', email_body)
    if not email_sent:
        print(f"[WARNING] Booking created but email could not be sent to {user.email}")
        print(f"   Booking ID: {booking.id}")
    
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
    bookings = Booking.query.filter_by(user_id=session['user_id']).order_by(Booking.created_at.desc()).all()
    return jsonify([{
        'id': b.id,
        'user_id': b.user_id,
        'username': b.user.username,
        'hotel_name': b.hotel.name,
        'hotel_address': b.hotel.address,
        'hotel_image_url': b.hotel.image_url,
        'check_in': str(b.check_in),
        'check_out': str(b.check_out),
        'guests': b.guests,
        'total_price': b.total_price,
        'created_at': b.created_at.isoformat()
    } for b in bookings]), 200

# Reviews Routes
@app.route('/api/reviews', methods=['GET'])
def get_reviews():
    try:
        # Get query parameters for filtering
        attraction_id = request.args.get('attraction_id', type=int)
        hotel_id = request.args.get('hotel_id', type=int)
        restaurant_id = request.args.get('restaurant_id', type=int)
        
        query = Review.query
        
        # Filter by entity type if provided
        if attraction_id:
            query = query.filter_by(attraction_id=attraction_id)
            print(f"[DEBUG] Fetching reviews for attraction_id: {attraction_id}")
        elif hotel_id:
            query = query.filter_by(hotel_id=hotel_id)
            print(f"[DEBUG] Fetching reviews for hotel_id: {hotel_id}")
        elif restaurant_id:
            query = query.filter_by(restaurant_id=restaurant_id)
            print(f"[DEBUG] Fetching reviews for restaurant_id: {restaurant_id}")
        else:
            # If no filter, get general reviews (no entity linked)
            query = query  # return all reviews
            print(f"[DEBUG] Fetching general reviews (no entity filter)")
        
        reviews = query.order_by(Review.created_at.desc()).limit(50).all()
        print(f"[DEBUG] Found {len(reviews)} reviews")
        
        return jsonify([{
            'id': r.id,
            'username': r.username,
            'rating': r.rating,
            'comment': r.comment,
            'created_at': r.created_at.isoformat(),
            'attraction_id': r.attraction_id,
            'hotel_id': r.hotel_id,
            'restaurant_id': r.restaurant_id
        } for r in reviews]), 200
    except Exception as e:
        print(f"[ERROR] Error fetching reviews: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({'error': f'Failed to fetch reviews: {str(e)}'}), 500

@app.route('/api/reviews', methods=['POST'])
@login_required
def create_review():
    try:
        data = request.json
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        
        print(f"[DEBUG] Received review data: {data}")
        
        rating = data.get('rating')
        comment = data.get('comment', '').strip()
        attraction_id = data.get('attraction_id')
        hotel_id = data.get('hotel_id')
        restaurant_id = data.get('restaurant_id')
        
        # Convert to int if not None
        if attraction_id is not None:
            try:
                attraction_id = int(attraction_id)
            except (ValueError, TypeError):
                return jsonify({'error': 'Invalid attraction_id'}), 400
        
        if hotel_id is not None:
            try:
                hotel_id = int(hotel_id)
            except (ValueError, TypeError):
                return jsonify({'error': 'Invalid hotel_id'}), 400
        
        if restaurant_id is not None:
            try:
                restaurant_id = int(restaurant_id)
            except (ValueError, TypeError):
                return jsonify({'error': 'Invalid restaurant_id'}), 400
        
        print(f"[DEBUG] Parsed IDs - attraction: {attraction_id}, hotel: {hotel_id}, restaurant: {restaurant_id}")
        
        if not rating or rating < 1 or rating > 5:
            return jsonify({'error': 'Rating must be between 1 and 5'}), 400
        
        if not comment or len(comment) < 10:
            return jsonify({'error': 'Comment must be at least 10 characters long'}), 400
        
        # Validate that at most one entity type is specified (or none for general reviews)
        entity_count = sum([bool(attraction_id), bool(hotel_id), bool(restaurant_id)])
        if entity_count > 1:
            return jsonify({'error': 'Review can only be for one entity (attraction, hotel, or restaurant)'}), 400
        # Allow entity_count == 0 for general reviews
        
        # Validate entity exists if specified
        if attraction_id:
            attraction = Attraction.query.get(attraction_id)
            if not attraction:
                return jsonify({'error': f'Attraction with ID {attraction_id} not found'}), 404
        elif hotel_id:
            hotel = Hotel.query.get(hotel_id)
            if not hotel:
                return jsonify({'error': f'Hotel with ID {hotel_id} not found'}), 404
        elif restaurant_id:
            restaurant = Restaurant.query.get(restaurant_id)
            if not restaurant:
                return jsonify({'error': f'Restaurant with ID {restaurant_id} not found'}), 404
        
        user = User.query.get(session['user_id'])
        if not user:
            return jsonify({'error': 'User not found'}), 404
        
        print(f"[DEBUG] User found: {user.username} (ID: {user.id})")
        
        # Check if user already reviewed this entity (only if entity is specified)
        existing_review = None
        if attraction_id:
            existing_review = Review.query.filter_by(user_id=session['user_id'], attraction_id=attraction_id).first()
        elif hotel_id:
            existing_review = Review.query.filter_by(user_id=session['user_id'], hotel_id=hotel_id).first()
        elif restaurant_id:
            existing_review = Review.query.filter_by(user_id=session['user_id'], restaurant_id=restaurant_id).first()
        # For general reviews (no entity), allow multiple reviews (users can update their opinion)
        
        if existing_review:
            return jsonify({'error': 'You have already reviewed this item'}), 400
        
        review = Review(
            user_id=session['user_id'],
            username=user.username,
            rating=rating,
            comment=comment,
            attraction_id=attraction_id,
            hotel_id=hotel_id,
            restaurant_id=restaurant_id
        )
        db.session.add(review)
        db.session.commit()
        
        print(f"[DEBUG] Review created successfully:")
        print(f"  - Review ID: {review.id}")
        print(f"  - User: {user.username}")
        print(f"  - Attraction ID: {attraction_id}")
        print(f"  - Hotel ID: {hotel_id}")
        print(f"  - Restaurant ID: {restaurant_id}")
        
        return jsonify({
            'message': 'Review submitted successfully',
            'review': {
                'id': review.id,
                'username': review.username,
                'rating': review.rating,
                'comment': review.comment,
                'created_at': review.created_at.isoformat(),
                'attraction_id': review.attraction_id,
                'hotel_id': review.hotel_id,
                'restaurant_id': review.restaurant_id
            }
        }), 201
    
    except Exception as e:
        print(f"[ERROR] Error creating review: {str(e)}")
        import traceback
        traceback.print_exc()
        db.session.rollback()
        return jsonify({'error': f'Failed to create review: {str(e)}'}), 500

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

# Health check endpoint
@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint to test database connection"""
    try:
        # Test database connection
        db.session.execute(db.text('SELECT 1'))
        return jsonify({
            'status': 'healthy',
            'database': 'connected'
        }), 200
    except Exception as e:
        return jsonify({
            'status': 'unhealthy',
            'database': 'disconnected',
            'error': str(e)
        }), 500

if __name__ == '__main__':
    # Test database connection at startup
    try:
        with app.app_context():
            db.session.execute(db.text('SELECT 1'))
            print("[SUCCESS] Database connection successful")
    except Exception as e:
        print(f"[ERROR] Database connection failed: {str(e)}")
        print(f"[HINT] Check your DATABASE_URL in backend/.env file")
        print(f"[HINT] Current DATABASE_URL: {database_url[:50]}...")
    
    app.run(debug=True, port=5000)


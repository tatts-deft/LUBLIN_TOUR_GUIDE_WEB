"""
Database initialization script.
Run this script to create tables and populate with sample data.
"""
from app import app, db, Hotel, Restaurant, Attraction, Review
from datetime import datetime

def init_database():
    with app.app_context():
        # Create all tables
        db.create_all()
        print("Database tables created successfully!")
        
        # Check if data already exists
        if Hotel.query.count() > 0:
            print("Sample data already exists. Skipping data insertion.")
            return
        
        # Add sample hotels
        sample_hotels = [
            Hotel(
                name='Hotel Lublin',
                description='Luxury hotel in the heart of Lublin',
                address='Krakowskie Przedmieście 56, 20-002 Lublin, Poland',
                latitude=51.2465,
                longitude=22.5684,
                price_per_night=120.00,
                rating=4.5,
                image_url='https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800'
            ),
            Hotel(
                name='Grand Hotel Lublin',
                description='Elegant hotel with modern amenities',
                address='ul. Narutowicza 56, 20-016 Lublin, Poland',
                latitude=51.2500,
                longitude=22.5700,
                price_per_night=95.00,
                rating=4.3,
                image_url='https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800'
            ),
            Hotel(
                name='Hotel Victoria',
                description='Comfortable stay near city center',
                address='ul. Narutowicza 58/60, 20-016 Lublin, Poland',
                latitude=51.2480,
                longitude=22.5720,
                price_per_night=75.00,
                rating=4.0,
                image_url='https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800'
            )
        ]
        db.session.add_all(sample_hotels)
        
        # Add sample restaurants
        sample_restaurants = [
            Restaurant(
                name='Restauracja Magia',
                description='Fine dining with Polish cuisine',
                address='ul. Grodzka 5, 20-112 Lublin, Poland',
                latitude=51.2470,
                longitude=22.5660,
                cuisine_type='Polish',
                rating=4.6,
                image_url='https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800'
            ),
            Restaurant(
                name='Mandragora',
                description='Traditional Jewish cuisine',
                address='ul. Rynek 8, 20-111 Lublin, Poland',
                latitude=51.2460,
                longitude=22.5670,
                cuisine_type='Jewish',
                rating=4.7,
                image_url='https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800'
            ),
            Restaurant(
                name='Czarcia Łapa',
                description='Cozy restaurant with local dishes',
                address='ul. Grodzka 21, 20-112 Lublin, Poland',
                latitude=51.2475,
                longitude=22.5665,
                cuisine_type='European',
                rating=4.4,
                image_url='https://images.unsplash.com/photo-1559339352-11d035aa65de?w=800'
            )
        ]
        db.session.add_all(sample_restaurants)
        
        # Add sample attractions
        sample_attractions = [
            Attraction(
                name='Lublin Castle',
                description='Historic castle with museum',
                address='ul. Zamkowa 9, 20-117 Lublin, Poland',
                latitude=51.2500,
                longitude=22.5700,
                category='Historic',
                rating=4.8,
                image_url='https://images.unsplash.com/photo-1515542622106-78bda8ba0e5b?w=800'
            ),
            Attraction(
                name='Old Town Lublin',
                description='Beautiful medieval old town',
                address='Rynek, 20-111 Lublin, Poland',
                latitude=51.2460,
                longitude=22.5670,
                category='Historic',
                rating=4.9,
                image_url='https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=800'
            ),
            Attraction(
                name='Majdanek Concentration Camp Memorial',
                description='Important historical memorial',
                address='Droga Męczenników Majdanka 67, 20-325 Lublin, Poland',
                latitude=51.2200,
                longitude=22.6000,
                category='Memorial',
                rating=4.7,
                image_url='https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800'
            )
        ]
        db.session.add_all(sample_attractions)
        
        db.session.commit()
        print("Sample data inserted successfully!")

if __name__ == '__main__':
    init_database()




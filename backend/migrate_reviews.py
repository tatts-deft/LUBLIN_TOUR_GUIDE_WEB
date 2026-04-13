"""
Migration script to add attraction_id, hotel_id, and restaurant_id columns to review table,
and payment_method and payment_status columns to booking table.
Run this script to update the database schema.
"""
from app import app, db
from sqlalchemy import text

def migrate_reviews():
    with app.app_context():
        try:
            # Check if columns exist and add them if they don't
            with db.engine.begin() as conn:
                # Check if attraction_id column exists
                result = conn.execute(text("""
                    SELECT column_name 
                    FROM information_schema.columns 
                    WHERE table_name='review' AND column_name='attraction_id'
                """))
                if not result.fetchone():
                    print("Adding attraction_id column to review table...")
                    conn.execute(text("""
                        ALTER TABLE review 
                        ADD COLUMN attraction_id INTEGER 
                        REFERENCES attraction(id)
                    """))
                    print("[OK] attraction_id column added")
                else:
                    print("[OK] attraction_id column already exists")
                
                # Check if hotel_id column exists
                result = conn.execute(text("""
                    SELECT column_name 
                    FROM information_schema.columns 
                    WHERE table_name='review' AND column_name='hotel_id'
                """))
                if not result.fetchone():
                    print("Adding hotel_id column to review table...")
                    conn.execute(text("""
                        ALTER TABLE review 
                        ADD COLUMN hotel_id INTEGER 
                        REFERENCES hotel(id)
                    """))
                    print("[OK] hotel_id column added")
                else:
                    print("[OK] hotel_id column already exists")
                
                # Check if restaurant_id column exists
                result = conn.execute(text("""
                    SELECT column_name 
                    FROM information_schema.columns 
                    WHERE table_name='review' AND column_name='restaurant_id'
                """))
                if not result.fetchone():
                    print("Adding restaurant_id column to review table...")
                    conn.execute(text("""
                        ALTER TABLE review 
                        ADD COLUMN restaurant_id INTEGER 
                        REFERENCES restaurant(id)
                    """))
                    print("[OK] restaurant_id column added")
                else:
                    print("[OK] restaurant_id column already exists")
                
                print("\n[SUCCESS] Review table migration completed!")
                
        except Exception as e:
            print(f"[ERROR] Error during review migration: {str(e)}")
            import traceback
            traceback.print_exc()

def migrate_bookings():
    with app.app_context():
        try:
            # Check if columns exist and add them if they don't
            with db.engine.begin() as conn:
                # Check if payment_method column exists
                result = conn.execute(text("""
                    SELECT column_name 
                    FROM information_schema.columns 
                    WHERE table_name='booking' AND column_name='payment_method'
                """))
                if not result.fetchone():
                    print("Adding payment_method column to booking table...")
                    conn.execute(text("""
                        ALTER TABLE booking 
                        ADD COLUMN payment_method VARCHAR(50) DEFAULT 'card'
                    """))
                    print("[OK] payment_method column added")
                else:
                    print("[OK] payment_method column already exists")
                
                # Check if payment_status column exists
                result = conn.execute(text("""
                    SELECT column_name 
                    FROM information_schema.columns 
                    WHERE table_name='booking' AND column_name='payment_status'
                """))
                if not result.fetchone():
                    print("Adding payment_status column to booking table...")
                    conn.execute(text("""
                        ALTER TABLE booking 
                        ADD COLUMN payment_status VARCHAR(50) DEFAULT 'pending'
                    """))
                    print("[OK] payment_status column added")
                else:
                    print("[OK] payment_status column already exists")
                
                print("\n[SUCCESS] Booking table migration completed!")
                
        except Exception as e:
            print(f"[ERROR] Error during booking migration: {str(e)}")
            import traceback
            traceback.print_exc()

def migrate_all():
    print("=" * 50)
    print("Starting database migrations...")
    print("=" * 50)
    migrate_reviews()
    print("\n" + "-" * 50)
    migrate_bookings()
    print("\n" + "=" * 50)
    print("[SUCCESS] All migrations completed!")
    print("=" * 50)

if __name__ == '__main__':
    migrate_all()


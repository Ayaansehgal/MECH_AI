from sqlalchemy.orm import Session
from database import SessionLocal, engine
import models
from auth import get_password_hash

def init_db():
    db = SessionLocal()
    print("Checking database state...")
    
    # 1. Hospital
    hospital = db.query(models.Hospital).filter(models.Hospital.name == "City General Hospital").first()
    if not hospital:
        print("Creating Hospital...")
        hospital = models.Hospital(
            name="City General Hospital",
            location="Mumbai, MH",
            subscription_tier="Premium"
        )
        db.add(hospital)
        db.commit()
        db.refresh(hospital)
    else:
        print(f"Hospital already exists: {hospital.name}")

    # 2. Admin User
    admin = db.query(models.User).filter(models.User.email == "admin@cityhospital.com").first()
    if not admin:
        print("Creating Admin User...")
        admin = models.User(
            email="admin@cityhospital.com",
            hashed_password=get_password_hash("admin123"),
            full_name="Dr. Rajesh Admin",
            role=models.UserRole.HOSPITAL_ADMIN,
            hospital_id=hospital.id
        )
        db.add(admin)
    else:
        print("Admin User already exists.")

    # 3. Doctor User
    doctor = db.query(models.User).filter(models.User.email == "doctor@cityhospital.com").first()
    if not doctor:
        print("Creating Doctor User...")
        doctor = models.User(
            email="doctor@cityhospital.com",
            hashed_password=get_password_hash("doc123"),
            full_name="Dr. Anjali Sharma",
            role=models.UserRole.DOCTOR,
            hospital_id=hospital.id
        )
        db.add(doctor)
    else:
        print("Doctor User already exists.")

    # 4. Inventory (Check if empty)
    if not db.query(models.Inventory).filter(models.Inventory.hospital_id == hospital.id).first():
        print("Seeding Inventory...")
        items = [
            models.Inventory(item_name="IV Fluids (500ml)", quantity=120, category="Medicine", hospital_id=hospital.id),
            models.Inventory(item_name="Dengue NS1 Antigen Kits", quantity=45, category="Equipment", hospital_id=hospital.id),
            models.Inventory(item_name="Paracetamol Infusion", quantity=80, category="Medicine", hospital_id=hospital.id),
            models.Inventory(item_name="Platelet Agitator", quantity=2, category="Equipment", hospital_id=hospital.id),
        ]
        db.add_all(items)
    else:
        print("Inventory already seeded.")
    
    db.commit()
    print("Seeding logic complete!")
    print(f"Hospital: {hospital.name} (ID: {hospital.id})")
    print(f"Admin User: admin@cityhospital.com / admin123")
    print(f"Doctor User: doctor@cityhospital.com / doc123")
    
    db.close()

if __name__ == "__main__":
    init_db()

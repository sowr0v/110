"""Secure CLI script to create the initial admin user without hardcoded passwords."""

import getpass
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from backend.core.security import hash_password
from backend.database.connection import SessionLocal
from backend.models.admin import AdminUser


def main() -> None:
    username = input("Admin username: ").strip()
    email = input("Admin email: ").strip()
    password = getpass.getpass("Admin password (min 8 chars): ")
    confirm = getpass.getpass("Confirm password: ")

    if not username or not email or len(password) < 8:
        print("Error: Invalid username, email, or password too short.")
        sys.exit(1)
    if password != confirm:
        print("Error: Passwords do not match.")
        sys.exit(1)

    db = SessionLocal()
    try:
        existing = db.query(AdminUser).filter(
            (AdminUser.username == username) | (AdminUser.email == email)
        ).first()
        if existing:
            print("Error: Admin user with that username or email already exists.")
            sys.exit(1)

        admin = AdminUser(
            username=username,
            email=email,
            password_hash=hash_password(password),
            role="admin",
            is_active=True,
        )
        db.add(admin)
        db.commit()
        print(f"Admin user '{username}' created successfully.")
    finally:
        db.close()


if __name__ == "__main__":
    main()

import sys
from pathlib import Path
from getpass import getpass

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from run import app
from app.extensions import db
from app.models import User

with app.app_context():
    user = db.session.get(User, 1)

    if user is None:
        raise RuntimeError("Admin account not found.")

    print(f"Resetting password for: {user.email}")

    password = getpass("Enter new Admin password: ")
    confirmation = getpass("Confirm new Admin password: ")

    if len(password) < 12:
        raise ValueError("Password must contain at least 12 characters.")

    if password != confirmation:
        raise ValueError("Passwords do not match.")

    user.set_password(password)
    db.session.commit()

    print("Admin password updated successfully.")

import getpass
import re
import sys
from datetime import datetime, timezone

from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError

from app import create_app
from app.extensions import db
from app.models import Role, User


def validate_email(email):
    return bool(re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", email))


def main():
    app = create_app()

    with app.app_context():
        try:
            # Prevent bootstrap if any user already exists.
            existing_count = db.session.scalar(
                select(func.count()).select_from(User)
            )

            if existing_count:
                print("Bootstrap denied: Users already exist.")
                return

            # Retrieve the existing Admin role.
            admin_role = db.session.execute(
                select(Role).where(
                    func.lower(Role.role_name) == "admin",
                    Role.active.is_(True)
                )
            ).scalar_one_or_none()

            if admin_role is None:
                print("Error: Active Admin role not found.")
                return

            print("\n========== MWRS ADMIN BOOTSTRAP ==========")

            name = input("Administrator name: ").strip()
            email = input("Administrator email: ").strip().lower()

            if not name or len(name) > 150:
                print("Invalid name.")
                return

            if not validate_email(email) or len(email) > 255:
                print("Invalid email address.")
                return

            password = getpass.getpass("Create password: ")
            confirm_password = getpass.getpass("Confirm password: ")

            if len(password) < 12:
                print("Password must contain at least 12 characters.")
                return

            if password != confirm_password:
                print("Passwords do not match.")
                return

            admin = User(
                name=name,
                email=email,
                role_id=admin_role.role_id,
                warehouse_id=None,
                active=True,
                created_at=datetime.now(timezone.utc)
            )

            admin.set_password(password)

            db.session.add(admin)
            db.session.commit()

            print("\nAdmin account created successfully.")
            print("User ID:", admin.user_id)
            print("Email:", admin.email)
            print("Role:", admin_role.role_name)
            print("Warehouse scope: GLOBAL")

        except IntegrityError:
            db.session.rollback()
            print("Account creation failed: Database constraint violation.")

        except Exception as error:
            db.session.rollback()
            print("Admin bootstrap failed:", type(error).__name__)
            sys.exit(1)

        finally:
            db.session.remove()


if __name__ == "__main__":
    main()
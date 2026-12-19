from sqlalchemy import func, select

from app.extensions import db
from app.models import User


def authenticate_user(email, password):
    """
    Authenticate a user using email and password.

    Returns:
        User object if authentication succeeds.
        None if credentials are invalid or account is inactive.
    """

    if not email or not password:
        return None

    user = db.session.execute(
        select(User).where(
            func.lower(User.email) == email.strip().lower()
        )
    ).scalar_one_or_none()

    if user is None:
        return None

    if not user.active:
        return None

    if not user.check_password(password):
        return None

    return user


def get_user_by_id(user_id):
    """
    Retrieve an active user using the database user ID.
    """

    user = db.session.get(User, user_id)

    if user is None or not user.active:
        return None

    return user
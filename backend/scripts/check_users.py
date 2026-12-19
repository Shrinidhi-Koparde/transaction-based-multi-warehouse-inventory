import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from run import app
from sqlalchemy import text
from app.extensions import db

with app.app_context():
    users = db.session.execute(text("""
        SELECT u.user_id, u.name, u.email, u.active,
               r.role_name, u.warehouse_id
        FROM mwrs.app_user u
        JOIN mwrs.role r ON r.role_id = u.role_id
        ORDER BY u.user_id
    """)).mappings().all()

    for user in users:
        print(dict(user))

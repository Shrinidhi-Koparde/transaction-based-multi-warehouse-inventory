import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from run import app
from sqlalchemy import text
from app.extensions import db

with app.app_context():
    result = db.session.execute(
        text("SELECT mwrs.has_permission(:uid, :p, :w)"),
        {
            "uid": 1,
            "p": "transfers.reject",
            "w": 2
        }
    ).scalar()

    print("Admin rejection permission:", result)

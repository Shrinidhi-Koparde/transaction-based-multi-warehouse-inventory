import sys
from pathlib import Path

BACKEND_ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_ROOT))

from run import app
from sqlalchemy import text
from app.extensions import db

with app.app_context():
    permissions = [
        ("transfers.approve", 2),
        ("inventory.reserve", 1),
        ("transfers.confirm_pickup", 1),
        ("transfers.confirm_delivery", 2),
    ]

    for permission, warehouse_id in permissions:
        result = db.session.execute(
            text("SELECT mwrs.has_permission(:uid, :p, :w)"),
            {"uid": 1, "p": permission, "w": warehouse_id}
        ).scalar()

        print(f"{permission} at warehouse {warehouse_id}: {result}")
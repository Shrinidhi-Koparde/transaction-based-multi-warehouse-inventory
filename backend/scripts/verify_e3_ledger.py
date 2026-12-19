import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from run import app
from sqlalchemy import text
from app.extensions import db

with app.app_context():
    rows = db.session.execute(text("""
        SELECT *
        FROM mwrs.inventory_transaction
        WHERE transfer_id = 1
        ORDER BY transaction_id
    """)).mappings().all()

    for row in rows:
        print(dict(row))

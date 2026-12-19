import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from run import app
from sqlalchemy import text
from app.extensions import db

tables = [
    "shortage_request",
    "shortage_request_line",
    "transfer",
    "transfer_line",
    "transfer_allocation",
]

with app.app_context():
    for table in tables:
        print(f"\n--- {table} ---")
        rows = db.session.execute(text("""
            SELECT column_name, data_type, is_nullable, column_default
            FROM information_schema.columns
            WHERE table_schema = 'mwrs'
              AND table_name = :table_name
            ORDER BY ordinal_position
        """), {"table_name": table}).all()

        for row in rows:
            print(row)

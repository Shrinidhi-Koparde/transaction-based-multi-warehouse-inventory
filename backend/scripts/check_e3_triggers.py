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
    "inventory",
]

with app.app_context():
    for table in tables:
        rows = db.session.execute(text("""
            SELECT trigger_name, event_manipulation, action_timing,
                   action_statement
            FROM information_schema.triggers
            WHERE event_object_schema = 'mwrs'
              AND event_object_table = :table_name
            ORDER BY trigger_name
        """), {"table_name": table}).all()

        print(f"\n--- {table} ---")
        for row in rows:
            print(row)

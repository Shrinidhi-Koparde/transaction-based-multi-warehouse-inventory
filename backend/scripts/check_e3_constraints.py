import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from run import app
from sqlalchemy import text
from app.extensions import db

with app.app_context():
    for table in ["shortage_request", "shortage_request_line", "transfer", "transfer_line", "transfer_allocation"]:
        print(f"\n--- {table} ---")
        rows = db.session.execute(text("""
            SELECT conname, pg_get_constraintdef(oid)
            FROM pg_constraint
            WHERE conrelid = CAST(:table_name AS regclass)
            AND contype = 'c'
        """), {"table_name": f"mwrs.{table}"}).all()

        for name, definition in rows:
            print(name, ":", definition)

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
        result = db.session.execute(
            text("""
                SELECT pg_get_serial_sequence(
                    :table_name,
                    :column_name
                )
            """),
            {
                "table_name": f"mwrs.{table}",
                "column_name": {
                    "shortage_request": "request_id",
                    "shortage_request_line": "request_line_id",
                    "transfer": "transfer_id",
                    "transfer_line": "transfer_line_id",
                    "transfer_allocation": "allocation_id",
                }[table],
            },
        ).scalar()

        print(f"{table}: {result}")

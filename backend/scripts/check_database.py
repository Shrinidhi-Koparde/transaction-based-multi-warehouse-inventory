import sys
from pathlib import Path

# Add backend root to Python import path
BACKEND_ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_ROOT))

from sqlalchemy import text
from app.extensions import db
from run import app


TABLES = [
    "warehouse",
    "product",
    "inventory",
    "demand_history",
    "warehouse_route",
    "shortage_request",
    "transfer",
    "transfer_line",
    "transfer_allocation"
]


def main():
    with app.app_context():
        print("\n========== MWRS DATABASE STATUS ==========\n")

        for table in TABLES:
            query = text(f"SELECT COUNT(*) FROM mwrs.{table}")
            count = db.session.execute(query).scalar_one()
            print(f"{table:<25}: {count}")

        print("\n==========================================\n")


if __name__ == "__main__":
    main()

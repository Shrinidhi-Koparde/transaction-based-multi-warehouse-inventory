import argparse
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))



ALLOWED_TRANSACTION_TYPES = {
    "RESERVE",
    "RELEASE",
    "PICKUP_OUT",
    "IN_TRANSIT_IN",
    "RECEIVE_IN",
    "IN_TRANSIT_OUT",
    "ADJUSTMENT_IN",
    "ADJUSTMENT_OUT",
    "DAMAGE",
    "LOSS",
}

LEDGER_QUERY = """
    SELECT
        transaction_id,
        transfer_id,
        allocation_id,
        warehouse_id,
        product_id,
        transaction_type,
        quantity,
        idempotency_key,
        before_state,
        after_state,
        created_at
    FROM mwrs.inventory_transaction
    WHERE transfer_id = :transfer_id
    ORDER BY transaction_id
"""

DUPLICATE_QUERY = """
    SELECT idempotency_key, warehouse_id, transaction_type, COUNT(*) AS row_count
    FROM mwrs.inventory_transaction
    GROUP BY idempotency_key, warehouse_id, transaction_type
    HAVING COUNT(*) > 1
    ORDER BY idempotency_key, warehouse_id, transaction_type
"""


def verify_transfer(transfer_id):
    from run import app
    from sqlalchemy import text
    from app.extensions import db

    checks_passed = True

    with app.app_context():
        try:
            db.session.execute(text("SET TRANSACTION READ ONLY"))

            rows = db.session.execute(
                text(LEDGER_QUERY),
                {"transfer_id": transfer_id},
            ).mappings().all()

            duplicates = db.session.execute(text(DUPLICATE_QUERY)).mappings().all()

            print(f"\nE3 ledger verification: transfer {transfer_id}")
            print(f"Ledger entries found: {len(rows)}")

            if not rows:
                print("FAIL: No ledger entries found for this transfer.")
                checks_passed = False

            for row in rows:
                transaction_type = row["transaction_type"]
                quantity = row["quantity"]
                before_state = row["before_state"]
                after_state = row["after_state"]

                valid_type = transaction_type in ALLOWED_TRANSACTION_TYPES
                valid_quantity = quantity is not None and quantity > 0
                valid_snapshots = (
                    isinstance(before_state, dict)
                    and isinstance(after_state, dict)
                )

                print(
                    f"Transaction {row['transaction_id']}: "
                    f"type={transaction_type}, quantity={quantity}, "
                    f"warehouse={row['warehouse_id']}, "
                    f"allocation={row['allocation_id']}"
                )

                if not valid_type:
                    print(f"FAIL: Unsupported transaction type: {transaction_type}")
                    checks_passed = False

                if not valid_quantity:
                    print(f"FAIL: Invalid quantity in transaction {row['transaction_id']}")
                    checks_passed = False

                if not valid_snapshots:
                    print(f"FAIL: Missing or invalid snapshots in transaction {row['transaction_id']}")
                    checks_passed = False

                if not row["idempotency_key"]:
                    print(f"FAIL: Missing idempotency key in transaction {row['transaction_id']}")
                    checks_passed = False

            if duplicates:
                print(
                    "\nFAIL: Duplicate ledger idempotency combinations found "
                    f"({len(duplicates)} groups)."
                )
                for duplicate in duplicates:
                    print(
                        f"  key={duplicate['idempotency_key']}, "
                        f"warehouse={duplicate['warehouse_id']}, "
                        f"type={duplicate['transaction_type']}, "
                        f"count={duplicate['row_count']}"
                    )
                checks_passed = False
            else:
                print("PASS: Ledger-wide idempotency combinations are unique.")

            if checks_passed:
                print("\nPASS: E3 ledger verification completed.")
            else:
                print("\nFAIL: E3 ledger verification found integrity issues.")

            return checks_passed

        finally:
            db.session.rollback()
            db.session.remove()


def main():
    parser = argparse.ArgumentParser(
        description="Read-only E3 inventory ledger verifier."
    )
    parser.add_argument(
        "transfer_id",
        type=int,
        help="Transfer ID whose ledger entries should be inspected.",
    )
    args = parser.parse_args()

    if args.transfer_id <= 0:
        parser.error("transfer_id must be a positive integer.")

    return 0 if verify_transfer(args.transfer_id) else 1


if __name__ == "__main__":
    sys.exit(main())

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from run import app
from sqlalchemy import text
from app.extensions import db


QUERY = text("""
    SELECT
        child.relname AS source_table,
        child_col.attname AS source_column,
        parent.relname AS target_table,
        parent_col.attname AS target_column,
        constraint_info.conname AS constraint_name,
        key_pair.ordinality AS column_position
    FROM pg_constraint constraint_info
    JOIN pg_class child
      ON child.oid = constraint_info.conrelid
    JOIN pg_namespace child_schema
      ON child_schema.oid = child.relnamespace
    JOIN pg_class parent
      ON parent.oid = constraint_info.confrelid
    JOIN LATERAL unnest(
        constraint_info.conkey,
        constraint_info.confkey
    ) WITH ORDINALITY AS key_pair(
        source_attnum,
        target_attnum,
        ordinality
    ) ON TRUE
    JOIN pg_attribute child_col
      ON child_col.attrelid = child.oid
     AND child_col.attnum = key_pair.source_attnum
    JOIN pg_attribute parent_col
      ON parent_col.attrelid = parent.oid
     AND parent_col.attnum = key_pair.target_attnum
    WHERE constraint_info.contype = 'f'
      AND child_schema.nspname = 'mwrs'
    ORDER BY
        child.relname,
        constraint_info.conname,
        key_pair.ordinality;
""")


def main():
    with app.app_context():
        try:
            rows = db.session.execute(QUERY).mappings().all()
            print(f"Foreign-key column mappings: {len(rows)}")

            for row in rows:
                print(
                    f"{row['source_table']}.{row['source_column']} -> "
                    f"{row['target_table']}.{row['target_column']} "
                    f"[{row['constraint_name']}, "
                    f"column {row['column_position']}]"
                )
        finally:
            db.session.remove()


if __name__ == "__main__":
    main()

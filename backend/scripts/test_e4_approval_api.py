import sys
from pathlib import Path
from getpass import getpass

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from run import app
from app.extensions import db
from sqlalchemy import text


def main():
    email = input("Admin email: ").strip()
    password = getpass("Admin password: ")

    with app.app_context():
        request_id = db.session.execute(
            text("""
                INSERT INTO mwrs.shortage_request
                    (destination_warehouse_id, requested_by,
                     priority, notes)
                VALUES (2, 1, 'MEDIUM', 'E4 approval API test')
                RETURNING request_id
            """)
        ).scalar_one()

        transfer_id = db.session.execute(
            text("""
                INSERT INTO mwrs.transfer (request_id, status)
                VALUES (:request_id, 'PROPOSED')
                RETURNING transfer_id
            """),
            {"request_id": request_id}
        ).scalar_one()

        db.session.commit()

        print("Test transfer created:", transfer_id)

        client = app.test_client()

        login = client.post(
            "/api/auth/login",
            json={"email": email, "password": password}
        )

        print("Login HTTP status:", login.status_code)
        assert login.status_code == 200

        token = login.get_json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}

        print("\nTesting transfer approval...")

        response = client.post(
            f"/api/transfers/{transfer_id}/approve",
            headers=headers,
            json={"note": "Approved for E4 API integration testing."}
        )

        print("Approval HTTP status:", response.status_code)
        print("Response:", response.get_json())

        assert response.status_code == 200

        result = db.session.execute(
            text("""
                SELECT status, approved_by, approved_at
                FROM mwrs.transfer
                WHERE transfer_id = :transfer_id
            """),
            {"transfer_id": transfer_id}
        ).one()

        print("\nFinal status:", result.status)
        print("Approved by:", result.approved_by)
        print("Approved at:", result.approved_at)

        assert result.status == "APPROVED"
        assert result.approved_by == 1
        assert result.approved_at is not None

        print("\nE4 APPROVAL API TEST: PASSED")


if __name__ == "__main__":
    main()

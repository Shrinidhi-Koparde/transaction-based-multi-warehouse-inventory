import sys
from pathlib import Path
from getpass import getpass

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from run import app


def main():
    email = input("Admin email: ").strip()
    password = getpass("Admin password: ")

    client = app.test_client()

    print("\n[1] Testing login...")

    login_response = client.post(
        "/api/auth/login",
        json={
            "email": email,
            "password": password
        }
    )

    print("Login HTTP status:", login_response.status_code)

    if login_response.status_code != 200:
        print("Login failed:", login_response.get_json())
        return

    token = login_response.get_json()["access_token"]
    print("JWT authentication: PASSED")

    print("\n[2] Testing transfer monitoring API...")

    response = client.get(
        "/api/monitoring/transfers/1",
        headers={
            "Authorization": f"Bearer {token}"
        }
    )

    print("Monitoring HTTP status:", response.status_code)

    result = response.get_json()
    print("\nAPI response:")
    print(result)

    if response.status_code == 200:
        data = result["data"]

        assert data["status"] == "RECEIVED"
        assert data["progress_percentage"] == 100
        assert data["quantities"]["pending_receipt"] == 0
        assert data["has_discrepancy"] is False

        print("\nMONITORING API TEST: PASSED")

    else:
        print("\nMONITORING API TEST: FAILED")


if __name__ == "__main__":
    main()

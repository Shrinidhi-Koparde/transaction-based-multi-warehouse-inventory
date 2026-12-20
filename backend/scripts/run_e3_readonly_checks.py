import subprocess
import sys
from pathlib import Path


SCRIPT_DIR = Path(__file__).resolve().parent

CHECKS = [
    "check_e3_columns.py",
    "check_e3_constraints.py",
    "check_e3_sequences.py",
    "check_e3_triggers.py",
]


def main():
    print("E3 read-only schema validation")
    print("Checks: " + ", ".join(CHECKS))

    failed = []

    for script in CHECKS:
        script_path = SCRIPT_DIR / script
        print(f"\n{'=' * 60}\nRunning {script}\n{'=' * 60}")

        if not script_path.is_file():
            print(f"SKIP: Script not found: {script_path}")
            failed.append(script)
            continue

        result = subprocess.run(
            [sys.executable, str(script_path)],
            cwd=str(SCRIPT_DIR.parent),
            check=False,
        )

        if result.returncode != 0:
            print(f"FAIL: {script} exited with code {result.returncode}")
            failed.append(script)
        else:
            print(f"PASS: {script}")

    if failed:
        print("\nE3 validation completed with failures:")
        for script in failed:
            print(f" - {script}")
        return 1

    print("\nPASS: All E3 read-only schema checks completed.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
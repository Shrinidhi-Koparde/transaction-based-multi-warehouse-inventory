import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from run import app
from app.engines.e4_operations_monitoring.monitoring_engine import (
    monitor_transfer,
)

with app.app_context():
    result = monitor_transfer(1)

    print("\n========== E4 MONITORING TEST ==========\n")
    print(result)

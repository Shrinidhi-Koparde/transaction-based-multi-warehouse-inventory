from datetime import date, datetime
from decimal import Decimal

from app.repositories.transfer_repository import (
    get_all_transfers,
    get_transfer_by_id,
    get_allocations_by_transfer,
    get_shortage_request_by_id
)


def _number(value):
    """Convert numeric values safely to float."""
    return float(value or 0)


def _allocation_progress(allocation):
    """Calculate progress for an individual allocation."""

    allocated = _number(allocation.allocated_qty)
    reserved = _number(allocation.reserved_qty)
    released = _number(allocation.released_qty)
    picked = _number(allocation.picked_qty)
    received = _number(allocation.received_qty)

    pending = max(0, picked - received)

    if allocated > 0:
        progress = min(100, (received / allocated) * 100)
    else:
        progress = 0

    return {
        "allocation_id": allocation.allocation_id,
        "source_warehouse_id": allocation.source_warehouse_id,
        "status": allocation.status,
        "allocated_qty": allocated,
        "reserved_qty": reserved,
        "released_qty": released,
        "picked_qty": picked,
        "received_qty": received,
        "pending_receipt_qty": pending,
        "progress_percentage": round(progress, 2),
        "lost_qty": _number(allocation.lost_qty),
        "damaged_qty": _number(allocation.damaged_qty),
        "missing_qty": _number(allocation.missing_qty)
    }


def monitor_transfer(transfer_id):
    """
    Monitor one transfer and its source allocations.

    This function only reads database records.
    It does not modify inventory or transfer transactions.
    """

    transfer = get_transfer_by_id(transfer_id)

    if transfer is None:
        return None

    allocations = get_allocations_by_transfer(transfer_id)

    allocation_details = [
        _allocation_progress(allocation)
        for allocation in allocations
    ]

    total_allocated = sum(
        item["allocated_qty"] for item in allocation_details
    )

    total_reserved = sum(
        item["reserved_qty"] for item in allocation_details
    )

    total_picked = sum(
        item["picked_qty"] for item in allocation_details
    )

    total_received = sum(
        item["received_qty"] for item in allocation_details
    )

    total_pending = sum(
        item["pending_receipt_qty"] for item in allocation_details
    )

    total_lost = sum(
        item["lost_qty"] for item in allocation_details
    )

    total_damaged = sum(
        item["damaged_qty"] for item in allocation_details
    )

    total_missing = sum(
        item["missing_qty"] for item in allocation_details
    )

    if total_allocated > 0:
        progress = min(
            100,
            (total_received / total_allocated) * 100
        )
    else:
        progress = 0

    # Check the associated shortage request deadline.
    shortage_request = get_shortage_request_by_id(
        transfer.request_id
    )

    required_by = (
        shortage_request.required_by
        if shortage_request else None
    )

    today = date.today()

    overdue = (
        required_by is not None
        and required_by.date() < today
        if isinstance(required_by, datetime)
        else required_by is not None and required_by < today
    )

    has_discrepancy = (
        total_lost > 0
        or total_damaged > 0
        or total_missing > 0
    )

    return {
        "transfer_id": transfer.transfer_id,
        "request_id": transfer.request_id,
        "status": transfer.status,
        "created_at": (
            transfer.created_at.isoformat()
            if transfer.created_at else None
        ),
        "updated_at": (
            transfer.updated_at.isoformat()
            if transfer.updated_at else None
        ),
        "required_by": (
            required_by.isoformat()
            if required_by else None
        ),
        "overdue": overdue,
        "progress_percentage": round(progress, 2),
        "quantities": {
            "allocated": total_allocated,
            "reserved": total_reserved,
            "picked": total_picked,
            "received": total_received,
            "pending_receipt": total_pending,
            "lost": total_lost,
            "damaged": total_damaged,
            "missing": total_missing
        },
        "has_discrepancy": has_discrepancy,
        "allocation_count": len(allocation_details),
        "allocations": allocation_details
    }


def monitor_all_transfers():
    """Monitor all transfers in the database."""

    transfers = get_all_transfers()

    results = []

    for transfer in transfers:
        monitoring_data = monitor_transfer(
            transfer.transfer_id
        )

        if monitoring_data is not None:
            results.append(monitoring_data)

    return results


def get_monitoring_summary():
    """Generate an overall transfer monitoring summary."""

    transfers = monitor_all_transfers()

    total_transfers = len(transfers)

    overdue_transfers = sum(
        1 for item in transfers if item["overdue"]
    )

    discrepancy_transfers = sum(
        1 for item in transfers
        if item["has_discrepancy"]
    )

    completed_transfers = sum(
        1 for item in transfers
        if str(item["status"]).upper() == "COMPLETED"
    )

    return {
        "total_transfers": total_transfers,
        "completed_transfers": completed_transfers,
        "overdue_transfers": overdue_transfers,
        "discrepancy_transfers": discrepancy_transfers,
        "active_transfers": (
            total_transfers - completed_transfers
        ),
        "transfers": transfers
    }

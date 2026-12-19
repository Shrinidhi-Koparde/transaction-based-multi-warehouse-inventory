from app.engines.e4_operations_monitoring.approval_engine import (
    approve_transfer_request,
    reject_transfer_request
)

from app.engines.e4_operations_monitoring.monitoring_engine import (
    monitor_transfer
)

from app.services.workflow_service import (
    reserve_stock,
    confirm_pickup,
    confirm_receipt
)


def approve_transfer(transfer_id, actor_id, note=None):
    """Coordinate transfer approval."""
    return approve_transfer_request(
        transfer_id=transfer_id,
        actor_id=actor_id,
        note=note
    )


def reject_transfer(transfer_id, actor_id, reason):
    """Coordinate transfer rejection."""
    return reject_transfer_request(
        transfer_id=transfer_id,
        actor_id=actor_id,
        reason=reason
    )


def reserve_transfer_stock(
    allocation_id,
    quantity,
    event_key,
    actor_id
):
    """Coordinate source inventory reservation."""
    return reserve_stock(
        allocation_id=allocation_id,
        quantity=quantity,
        event_key=event_key,
        actor_id=actor_id
    )


def dispatch_transfer(
    allocation_id,
    quantity,
    event_key,
    actor_id
):
    """Coordinate transfer pickup and dispatch."""
    return confirm_pickup(
        allocation_id=allocation_id,
        quantity=quantity,
        event_key=event_key,
        actor_id=actor_id
    )


def receive_transfer(
    allocation_id,
    quantity,
    event_key,
    actor_id
):
    """Coordinate destination receipt confirmation."""
    return confirm_receipt(
        allocation_id=allocation_id,
        quantity=quantity,
        event_key=event_key,
        actor_id=actor_id
    )


def get_transfer_workflow_status(transfer_id):
    """Return the latest monitoring information for a transfer."""
    monitoring_data = monitor_transfer(transfer_id)

    if monitoring_data is None:
        return {
            "success": False,
            "message": "Transfer not found.",
            "data": None
        }

    return {
        "success": True,
        "message": "Transfer workflow status retrieved.",
        "data": monitoring_data
    }

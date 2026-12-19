from app.engines.e4_operations_monitoring.workflow_engine import (
    approve_transfer,
    reject_transfer,
    reserve_transfer_stock,
    dispatch_transfer,
    receive_transfer,
    get_transfer_workflow_status
)


def process_approval(transfer_id, actor_id, note=None):
    """Process transfer approval."""
    return approve_transfer(transfer_id, actor_id, note)


def process_rejection(transfer_id, actor_id, reason):
    """Process transfer rejection."""
    return reject_transfer(transfer_id, actor_id, reason)


def process_reservation(allocation_id, quantity, event_key, actor_id):
    """Process source inventory reservation."""
    return reserve_transfer_stock(
        allocation_id,
        quantity,
        event_key,
        actor_id
    )


def process_dispatch(allocation_id, quantity, event_key, actor_id):
    """Process goods pickup and dispatch."""
    return dispatch_transfer(
        allocation_id,
        quantity,
        event_key,
        actor_id
    )


def process_receipt(allocation_id, quantity, event_key, actor_id):
    """Process destination receipt."""
    return receive_transfer(
        allocation_id,
        quantity,
        event_key,
        actor_id
    )


def track_transfer(transfer_id):
    """Retrieve current transfer workflow progress."""
    return get_transfer_workflow_status(transfer_id)

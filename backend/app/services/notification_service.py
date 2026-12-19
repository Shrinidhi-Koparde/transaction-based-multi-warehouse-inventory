from app.engines.e4_operations_monitoring.notification_engine import (
    create_notification,
    create_transfer_notification,
    create_discrepancy_notification
)


def generate_notification(
    event_type,
    transfer_id,
    recipient_id=None,
    message=None,
    details=None
):
    """Generate an operational notification."""

    return create_notification(
        event_type=event_type,
        transfer_id=transfer_id,
        recipient_id=recipient_id,
        message=message,
        details=details
    )


def notify_transfer_event(
    event_type,
    transfer_id,
    recipient_id=None,
    details=None
):
    """Generate a notification for a transfer event."""

    return create_transfer_notification(
        event_type=event_type,
        transfer_id=transfer_id,
        recipient_id=recipient_id,
        details=details
    )


def notify_discrepancy(
    transfer_id,
    discrepancy_type,
    quantity,
    recipient_id=None
):
    """Generate a notification for a transfer discrepancy."""

    return create_discrepancy_notification(
        transfer_id=transfer_id,
        discrepancy_type=discrepancy_type,
        quantity=quantity,
        recipient_id=recipient_id
    )

from datetime import datetime, timezone


SUPPORTED_EVENTS = {
    "TRANSFER_APPROVED",
    "TRANSFER_REJECTED",
    "STOCK_RESERVED",
    "TRANSFER_PICKED_UP",
    "TRANSFER_RECEIVED",
    "TRANSFER_COMPLETED",
    "TRANSFER_OVERDUE",
    "TRANSFER_DISCREPANCY"
}


EVENT_MESSAGES = {
    "TRANSFER_APPROVED": "Transfer has been approved.",
    "TRANSFER_REJECTED": "Transfer has been rejected.",
    "STOCK_RESERVED": "Source inventory has been reserved.",
    "TRANSFER_PICKED_UP": "Goods have been picked up and dispatched.",
    "TRANSFER_RECEIVED": "Goods have been received at the destination.",
    "TRANSFER_COMPLETED": "Transfer has been completed successfully.",
    "TRANSFER_OVERDUE": "Transfer has passed its required delivery date.",
    "TRANSFER_DISCREPANCY": "A transfer inventory discrepancy has been reported."
}


def create_notification(
    event_type,
    transfer_id,
    recipient_id=None,
    message=None,
    details=None
):
    """
    Generate a standardized operational notification.

    This function creates notification data only.
    It does not send messages or write to the database.
    """

    if not isinstance(event_type, str):
        raise ValueError("Event type must be a string.")

    event_type = event_type.strip().upper()

    if event_type not in SUPPORTED_EVENTS:
        raise ValueError("Unsupported notification event type.")

    if not isinstance(transfer_id, int) or transfer_id <= 0:
        raise ValueError("A valid transfer ID is required.")

    if recipient_id is not None:
        if not isinstance(recipient_id, int) or recipient_id <= 0:
            raise ValueError("Recipient ID must be a positive integer.")

    if message is not None and not isinstance(message, str):
        raise ValueError("Notification message must be a string.")

    if details is not None and not isinstance(details, dict):
        raise ValueError("Notification details must be a dictionary.")

    return {
        "event_type": event_type,
        "transfer_id": transfer_id,
        "recipient_id": recipient_id,
        "message": message or EVENT_MESSAGES[event_type],
        "details": details or {},
        "created_at": datetime.now(timezone.utc).isoformat(),
        "status": "PENDING"
    }


def create_transfer_notification(
    event_type,
    transfer_id,
    recipient_id=None,
    details=None
):
    """Create a notification using the standard event message."""

    return create_notification(
        event_type=event_type,
        transfer_id=transfer_id,
        recipient_id=recipient_id,
        details=details
    )


def create_discrepancy_notification(
    transfer_id,
    discrepancy_type,
    quantity,
    recipient_id=None
):
    """Create a notification for a transfer discrepancy."""

    if not isinstance(discrepancy_type, str) or not discrepancy_type.strip():
        raise ValueError("A discrepancy type is required.")

    return create_notification(
        event_type="TRANSFER_DISCREPANCY",
        transfer_id=transfer_id,
        recipient_id=recipient_id,
        details={
            "discrepancy_type": discrepancy_type.strip(),
            "quantity": quantity
        }
    )

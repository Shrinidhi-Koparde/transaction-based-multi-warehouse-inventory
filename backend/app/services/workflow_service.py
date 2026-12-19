from decimal import Decimal, InvalidOperation

from sqlalchemy import text

from app.extensions import db


def _validate_quantity(quantity):
    """Validate a positive transfer quantity."""
    try:
        quantity = Decimal(str(quantity))
    except (InvalidOperation, TypeError, ValueError):
        raise ValueError("Quantity must be a valid number.")

    if not quantity.is_finite() or quantity <= 0:
        raise ValueError("Quantity must be greater than zero.")

    return quantity


def _validate_event_key(event_key):
    """Validate the idempotency key used by E3."""
    if not isinstance(event_key, str) or not event_key.strip():
        raise ValueError("A valid event key is required.")

    if len(event_key) > 200:
        raise ValueError("Event key cannot exceed 200 characters.")

    return event_key.strip()


def _execute_e3_transaction(function_name, allocation_id,
                            quantity, event_key, actor_id):
    """
    Execute an authoritative E3 inventory transaction.

    E3 owns inventory locking, consistency checks, ledger entries,
    audit logging and idempotency.
    """
    allowed_functions = {
        "reserve_allocation",
        "pickup_allocation",
        "receive_allocation"
    }

    if function_name not in allowed_functions:
        raise ValueError("Unsupported inventory transaction.")

    quantity = _validate_quantity(quantity)
    event_key = _validate_event_key(event_key)

    try:
        result = db.session.execute(
            text(
                f"""
                SELECT mwrs.{function_name}(
                    :allocation_id,
                    :quantity,
                    :event_key,
                    :actor_id
                )
                """
            ),
            {
                "allocation_id": int(allocation_id),
                "quantity": quantity,
                "event_key": event_key,
                "actor_id": int(actor_id)
            }
        ).scalar_one()

        db.session.commit()

        return {
            "success": True,
            "allocation_id": int(allocation_id),
            "transaction_id": result,
            "message": "Inventory transaction completed successfully."
        }

    except Exception:
        db.session.rollback()
        raise


def reserve_stock(allocation_id, quantity, event_key, actor_id):
    """Reserve source warehouse stock through E3."""
    return _execute_e3_transaction(
        "reserve_allocation",
        allocation_id,
        quantity,
        event_key,
        actor_id
    )


def confirm_pickup(allocation_id, quantity, event_key, actor_id):
    """Confirm stock pickup through E3."""
    return _execute_e3_transaction(
        "pickup_allocation",
        allocation_id,
        quantity,
        event_key,
        actor_id
    )


def confirm_receipt(allocation_id, quantity, event_key, actor_id):
    """Confirm destination warehouse receipt through E3."""
    return _execute_e3_transaction(
        "receive_allocation",
        allocation_id,
        quantity,
        event_key,
        actor_id
    )
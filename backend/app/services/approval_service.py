from sqlalchemy import text

from app.extensions import db


def approve_transfer(transfer_id, actor_id, note=None):
    """
    Approve a transfer using E3's authoritative database function.

    E3 validates the transfer status, actor permissions and
    records the approval audit entry.
    """
    try:
        result = db.session.execute(
            text("""
                SELECT mwrs.approve_transfer(
                    :transfer_id,
                    :actor_id,
                    :note
                )
            """),
            {
                "transfer_id": int(transfer_id),
                "actor_id": int(actor_id),
                "note": note
            }
        ).scalar_one()

        db.session.commit()

        return {
            "success": True,
            "transfer_id": result,
            "message": "Transfer approved successfully."
        }

    except Exception:
        db.session.rollback()
        raise


def reject_transfer(transfer_id, actor_id, reason):
    """
    Reject a transfer using E3's authoritative database function.

    A rejection reason is mandatory.
    """
    if not reason or not reason.strip():
        raise ValueError("A rejection reason is required.")

    try:
        result = db.session.execute(
            text("""
                SELECT mwrs.reject_transfer(
                    :transfer_id,
                    :actor_id,
                    :reason
                )
            """),
            {
                "transfer_id": int(transfer_id),
                "actor_id": int(actor_id),
                "reason": reason.strip()
            }
        ).scalar_one()

        db.session.commit()

        return {
            "success": True,
            "transfer_id": result,
            "message": "Transfer rejected successfully."
        }

    except Exception:
        db.session.rollback()
        raise
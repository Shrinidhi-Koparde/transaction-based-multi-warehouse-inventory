from app.services.approval_service import (
    approve_transfer as execute_approval,
    reject_transfer as execute_rejection
)

from app.repositories.transfer_repository import (
    get_transfer_by_id
)


def approve_transfer_request(transfer_id, actor_id, note=None):
    """
    Validate and coordinate transfer approval.

    E3 remains responsible for permission checks,
    transfer-state validation and database updates.
    """

    if not isinstance(transfer_id, int) or transfer_id <= 0:
        raise ValueError("A valid transfer ID is required.")

    if not isinstance(actor_id, int) or actor_id <= 0:
        raise ValueError("A valid actor ID is required.")

    transfer = get_transfer_by_id(transfer_id)

    if transfer is None:
        raise ValueError("Transfer does not exist.")

    if note is not None and not isinstance(note, str):
        raise ValueError("Approval note must be a string.")

    return execute_approval(
        transfer_id=transfer_id,
        actor_id=actor_id,
        note=note
    )


def reject_transfer_request(transfer_id, actor_id, reason):
    """
    Validate and coordinate transfer rejection.

    E3 performs the authoritative rejection transaction.
    """

    if not isinstance(transfer_id, int) or transfer_id <= 0:
        raise ValueError("A valid transfer ID is required.")

    if not isinstance(actor_id, int) or actor_id <= 0:
        raise ValueError("A valid actor ID is required.")

    transfer = get_transfer_by_id(transfer_id)

    if transfer is None:
        raise ValueError("Transfer does not exist.")

    if not isinstance(reason, str) or not reason.strip():
        raise ValueError("A rejection reason is required.")

    return execute_rejection(
        transfer_id=transfer_id,
        actor_id=actor_id,
        reason=reason.strip()
    )

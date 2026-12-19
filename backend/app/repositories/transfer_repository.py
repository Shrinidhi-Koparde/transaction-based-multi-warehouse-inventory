from sqlalchemy import select

from app.extensions import db
from app.models import (
    Transfer,
    TransferLine,
    TransferAllocation,
    ShortageRequest,
    ShortageRequestLine
)


def get_all_transfers():
    """Retrieve all transfers, newest first."""
    statement = (
        select(Transfer)
        .order_by(Transfer.created_at.desc())
    )
    return db.session.execute(statement).scalars().all()


def get_transfer_by_id(transfer_id):
    """Retrieve a transfer using its ID."""
    return db.session.get(Transfer, transfer_id)


def get_transfers_by_status(status):
    """Retrieve transfers matching a particular status."""
    statement = (
        select(Transfer)
        .where(Transfer.status == status)
        .order_by(Transfer.created_at.desc())
    )
    return db.session.execute(statement).scalars().all()


def get_transfers_by_request(request_id):
    """Retrieve transfers associated with a shortage request."""
    statement = (
        select(Transfer)
        .where(Transfer.request_id == request_id)
        .order_by(Transfer.created_at.desc())
    )
    return db.session.execute(statement).scalars().all()


def get_all_shortage_requests():
    """Retrieve all shortage requests."""
    statement = (
        select(ShortageRequest)
        .order_by(ShortageRequest.created_at.desc())
    )
    return db.session.execute(statement).scalars().all()


def get_shortage_request_by_id(request_id):
    """Retrieve a shortage request by ID."""
    return db.session.get(ShortageRequest, request_id)


def get_shortage_request_lines(request_id):
    """Retrieve all product lines belonging to a shortage request."""
    statement = (
        select(ShortageRequestLine)
        .where(ShortageRequestLine.request_id == request_id)
        .order_by(ShortageRequestLine.request_line_id.asc())
    )
    return db.session.execute(statement).scalars().all()


def get_transfer_lines(transfer_id):
    """Retrieve all lines belonging to a transfer."""
    statement = (
        select(TransferLine)
        .where(TransferLine.transfer_id == transfer_id)
        .order_by(TransferLine.transfer_line_id.asc())
    )
    return db.session.execute(statement).scalars().all()


def get_transfer_allocations(transfer_line_id):
    """Retrieve allocations belonging to a transfer line."""
    statement = (
        select(TransferAllocation)
        .where(TransferAllocation.transfer_line_id == transfer_line_id)
        .order_by(TransferAllocation.allocation_id.asc())
    )
    return db.session.execute(statement).scalars().all()


def get_allocations_by_transfer(transfer_id):
    """Retrieve all allocations associated with a transfer."""
    statement = (
        select(TransferAllocation)
        .join(
            TransferLine,
            TransferAllocation.transfer_line_id
            == TransferLine.transfer_line_id
        )
        .where(TransferLine.transfer_id == transfer_id)
        .order_by(TransferAllocation.allocation_id.asc())
    )
    return db.session.execute(statement).scalars().all()


def serialize_shortage_request(request):
    """Serialize a shortage request and its product lines."""
    lines = get_shortage_request_lines(request.request_id)

    return {
        "request_id": request.request_id,
        "destination_warehouse_id": request.destination_warehouse_id,
        "destination_warehouse": (
            request.destination_warehouse.warehouse_name
        ),
        "requested_by": request.requested_by,
        "priority": request.priority,
        "required_by": (
            request.required_by.isoformat()
            if request.required_by else None
        ),
        "status": request.status,
        "notes": request.notes,
        "created_at": (
            request.created_at.isoformat()
            if request.created_at else None
        ),
        "updated_at": (
            request.updated_at.isoformat()
            if request.updated_at else None
        ),
        "lines": [
            {
                "request_line_id": line.request_line_id,
                "product_id": line.product_id,
                "product_name": line.product.product_name,
                "required_qty": float(line.required_qty),
                "fulfilled_qty": float(line.fulfilled_qty),
                "remaining_qty": float(line.remaining_qty),
                "unit": line.unit,
                "status": line.status
            }
            for line in lines
        ]
    }


def serialize_transfer(transfer):
    """Serialize a transfer, its lines and source allocations."""
    lines = get_transfer_lines(transfer.transfer_id)

    serialized_lines = []

    for line in lines:
        allocations = get_transfer_allocations(
            line.transfer_line_id
        )

        serialized_allocations = []

        for allocation in allocations:
            serialized_allocations.append({
                "allocation_id": allocation.allocation_id,
                "source_warehouse_id": allocation.source_warehouse_id,
                "source_warehouse": (
                    allocation.source_warehouse.warehouse_name
                ),
                "allocated_qty": float(allocation.allocated_qty),
                "reserved_qty": float(allocation.reserved_qty),
                "released_qty": float(allocation.released_qty),
                "picked_qty": float(allocation.picked_qty),
                "received_qty": float(allocation.received_qty),
                "pending_receipt_qty": float(
                    allocation.pending_receipt_qty
                ),
                "status": allocation.status,
                "score": (
                    float(allocation.score)
                    if allocation.score is not None else None
                )
            })

        serialized_lines.append({
            "transfer_line_id": line.transfer_line_id,
            "request_line_id": line.request_line_id,
            "product_id": line.product_id,
            "product_name": line.product.product_name,
            "planned_qty": float(line.planned_qty),
            "unit": line.unit,
            "allocations": serialized_allocations
        })

    return {
        "transfer_id": transfer.transfer_id,
        "request_id": transfer.request_id,
        "status": transfer.status,
        "approved_by": transfer.approved_by,
        "approved_at": (
            transfer.approved_at.isoformat()
            if transfer.approved_at else None
        ),
        "created_at": (
            transfer.created_at.isoformat()
            if transfer.created_at else None
        ),
        "updated_at": (
            transfer.updated_at.isoformat()
            if transfer.updated_at else None
        ),
        "lines": serialized_lines
    }
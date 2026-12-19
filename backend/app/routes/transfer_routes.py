from flask import Blueprint, jsonify, request
from flask_jwt_extended import get_jwt_identity, jwt_required

from app.services.approval_service import (
    approve_transfer,
    reject_transfer
)

from app.services.workflow_service import (
    reserve_stock,
    confirm_pickup,
    confirm_receipt
)


transfer_bp = Blueprint(
    "transfers",
    __name__,
    url_prefix="/api/transfers"
)


def get_actor_id():
    """Get authenticated user ID from JWT."""
    return int(get_jwt_identity())


def validate_json_body():
    """Validate that the request contains a JSON object."""
    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return None

    return data


@transfer_bp.route("/<int:transfer_id>/approve", methods=["POST"])
@jwt_required()
def approve_transfer_route(transfer_id):

    data = validate_json_body()

    if data is None:
        return jsonify({
            "status": "error",
            "message": "A valid JSON request body is required."
        }), 400

    note = data.get("note")

    if note is not None and not isinstance(note, str):
        return jsonify({
            "status": "error",
            "message": "Note must be a string."
        }), 400

    try:
        result = approve_transfer(
            transfer_id=transfer_id,
            actor_id=get_actor_id(),
            note=note
        )

        return jsonify({
            "status": "success",
            "data": result
        }), 200

    except Exception:
        return jsonify({
            "status": "error",
            "message": "Unable to approve transfer. Check transfer status and permissions."
        }), 409


@transfer_bp.route("/<int:transfer_id>/reject", methods=["POST"])
@jwt_required()
def reject_transfer_route(transfer_id):

    data = validate_json_body()

    if data is None:
        return jsonify({
            "status": "error",
            "message": "A valid JSON request body is required."
        }), 400

    reason = data.get("reason")

    if not isinstance(reason, str) or not reason.strip():
        return jsonify({
            "status": "error",
            "message": "A rejection reason is required."
        }), 400

    try:
        result = reject_transfer(
            transfer_id=transfer_id,
            actor_id=get_actor_id(),
            reason=reason
        )

        return jsonify({
            "status": "success",
            "data": result
        }), 200

    except Exception:
        return jsonify({
            "status": "error",
            "message": "Unable to reject transfer. Check transfer status and permissions."
        }), 409


@transfer_bp.route(
    "/allocations/<int:allocation_id>/reserve",
    methods=["POST"]
)
@jwt_required()
def reserve_allocation_route(allocation_id):

    data = validate_json_body()

    if data is None:
        return jsonify({
            "status": "error",
            "message": "A valid JSON request body is required."
        }), 400

    quantity = data.get("quantity")
    event_key = data.get("event_key")

    try:
        result = reserve_stock(
            allocation_id=allocation_id,
            quantity=quantity,
            event_key=event_key,
            actor_id=get_actor_id()
        )

        return jsonify({
            "status": "success",
            "data": result
        }), 200

    except ValueError as error:
        return jsonify({
            "status": "error",
            "message": str(error)
        }), 400

    except Exception:
        return jsonify({
            "status": "error",
            "message": "Unable to reserve inventory. Check allocation status and permissions."
        }), 409


@transfer_bp.route(
    "/allocations/<int:allocation_id>/pickup",
    methods=["POST"]
)
@jwt_required()
def confirm_pickup_route(allocation_id):

    data = validate_json_body()

    if data is None:
        return jsonify({
            "status": "error",
            "message": "A valid JSON request body is required."
        }), 400

    quantity = data.get("quantity")
    event_key = data.get("event_key")

    try:
        result = confirm_pickup(
            allocation_id=allocation_id,
            quantity=quantity,
            event_key=event_key,
            actor_id=get_actor_id()
        )

        return jsonify({
            "status": "success",
            "data": result
        }), 200

    except ValueError as error:
        return jsonify({
            "status": "error",
            "message": str(error)
        }), 400

    except Exception:
        return jsonify({
            "status": "error",
            "message": "Unable to confirm pickup. Check allocation status and permissions."
        }), 409


@transfer_bp.route(
    "/allocations/<int:allocation_id>/receive",
    methods=["POST"]
)
@jwt_required()
def confirm_receipt_route(allocation_id):

    data = validate_json_body()

    if data is None:
        return jsonify({
            "status": "error",
            "message": "A valid JSON request body is required."
        }), 400

    quantity = data.get("quantity")
    event_key = data.get("event_key")

    try:
        result = confirm_receipt(
            allocation_id=allocation_id,
            quantity=quantity,
            event_key=event_key,
            actor_id=get_actor_id()
        )

        return jsonify({
            "status": "success",
            "data": result
        }), 200

    except ValueError as error:
        return jsonify({
            "status": "error",
            "message": str(error)
        }), 400

    except Exception:
        return jsonify({
            "status": "error",
            "message": "Unable to confirm receipt. Check allocation status and permissions."
        }), 409

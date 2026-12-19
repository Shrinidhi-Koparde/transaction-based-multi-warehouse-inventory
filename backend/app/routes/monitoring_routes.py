from flask import Blueprint, jsonify
from flask_jwt_extended import get_jwt_identity, jwt_required
from sqlalchemy import text

from app.extensions import db
from app.repositories.transfer_repository import get_transfer_by_id
from app.engines.e4_operations_monitoring.monitoring_engine import (
    monitor_transfer,
    get_monitoring_summary
)


monitoring_bp = Blueprint(
    "monitoring",
    __name__,
    url_prefix="/api/monitoring"
)


def check_permission(user_id, warehouse_id):
    """Check E3 warehouse-scoped permission."""

    return db.session.execute(
        text("""
            SELECT mwrs.has_permission(
                :user_id,
                :permission_code,
                :warehouse_id
            )
        """),
        {
            "user_id": user_id,
            "permission_code": "transfers.view_status",
            "warehouse_id": warehouse_id
        }
    ).scalar_one()


@monitoring_bp.route(
    "/transfers/<int:transfer_id>",
    methods=["GET"]
)
@jwt_required()
def transfer_monitoring(transfer_id):

    user_id = int(get_jwt_identity())

    transfer = get_transfer_by_id(transfer_id)

    if transfer is None:
        return jsonify({
            "status": "error",
            "message": "Transfer not found."
        }), 404

    warehouse_id = transfer.request.destination_warehouse_id

    try:
        permitted = check_permission(user_id, warehouse_id)

        if not permitted:
            return jsonify({
                "status": "error",
                "message": "You are not authorized to view this transfer."
            }), 403

        result = monitor_transfer(transfer_id)

        return jsonify({
            "status": "success",
            "data": result
        }), 200

    except Exception:
        db.session.rollback()

        return jsonify({
            "status": "error",
            "message": "Unable to retrieve transfer monitoring information."
        }), 500


@monitoring_bp.route("/summary", methods=["GET"])
@jwt_required()
def monitoring_summary():

    user_id = int(get_jwt_identity())

    try:
        permitted = db.session.execute(
            text("""
                SELECT mwrs.has_permission(
                    :user_id,
                    :permission_code,
                    NULL
                )
            """),
            {
                "user_id": user_id,
                "permission_code": "audit.view_all"
            }
        ).scalar_one()

        if not permitted:
            return jsonify({
                "status": "error",
                "message": "You are not authorized to view the global summary."
            }), 403

        result = get_monitoring_summary()

        return jsonify({
            "status": "success",
            "data": result
        }), 200

    except Exception:
        db.session.rollback()

        return jsonify({
            "status": "error",
            "message": "Unable to retrieve monitoring summary."
        }), 500

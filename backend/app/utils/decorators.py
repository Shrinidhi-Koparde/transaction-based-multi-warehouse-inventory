from functools import wraps

from flask import jsonify
from flask_jwt_extended import (
    get_jwt_identity,
    verify_jwt_in_request
)
from sqlalchemy import text

from app.extensions import db


def permission_required(permission_code):
    """
    Enforce permissions using E3's database authorization function.

    For warehouse-scoped operations, the route must include
    warehouse_id as a keyword argument.
    """

    def decorator(view_function):

        @wraps(view_function)
        def wrapper(*args, **kwargs):

            # Validate JWT
            verify_jwt_in_request()

            user_id = get_jwt_identity()

            # Obtain warehouse context from the route.
            # Never trust a warehouse ID supplied only in the body.
            warehouse_id = kwargs.get("warehouse_id")

            if warehouse_id is not None:
                try:
                    warehouse_id = int(warehouse_id)
                except (TypeError, ValueError):
                    return jsonify({
                        "status": "error",
                        "message": "Invalid warehouse context."
                    }), 400

            # Ask E3 to authorize the operation.
            permitted = db.session.execute(
                text("""
                    SELECT mwrs.has_permission(
                        :user_id,
                        :permission_code,
                        :warehouse_id
                    )
                """),
                {
                    "user_id": int(user_id),
                    "permission_code": permission_code,
                    "warehouse_id": warehouse_id
                }
            ).scalar()

            if not permitted:
                return jsonify({
                    "status": "error",
                    "message": "You do not have permission to perform this operation."
                }), 403

            return view_function(*args, **kwargs)

        return wrapper

    return decorator

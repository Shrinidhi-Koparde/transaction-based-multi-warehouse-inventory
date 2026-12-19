from datetime import datetime, timezone

from flask import Blueprint, jsonify, request
from flask_jwt_extended import (
    create_access_token,
    get_jwt,
    get_jwt_identity,
    jwt_required
)
from sqlalchemy import select

from app.extensions import db
from app.models import RevokedToken
from app.services.auth_service import (
    authenticate_user,
    get_user_by_id
)


auth_bp = Blueprint("auth", __name__, url_prefix="/api/auth")


@auth_bp.route("/login", methods=["POST"])
def login():
    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({
            "status": "error",
            "message": "A valid JSON request body is required."
        }), 400

    email = data.get("email")
    password = data.get("password")

    if not isinstance(email, str) or not isinstance(password, str):
        return jsonify({
            "status": "error",
            "message": "Email and password are required."
        }), 400

    user = authenticate_user(email, password)

    if user is None:
        return jsonify({
            "status": "error",
            "message": "Invalid email or password."
        }), 401

    access_token = create_access_token(
        identity=str(user.user_id)
    )

    return jsonify({
        "status": "success",
        "message": "Login successful.",
        "access_token": access_token,
        "token_type": "Bearer",
        "user": {
            "user_id": user.user_id,
            "name": user.name,
            "email": user.email,
            "role": user.role.role_name,
            "warehouse_id": user.warehouse_id
        }
    }), 200


@auth_bp.route("/me", methods=["GET"])
@jwt_required()
def current_user():
    user_id = get_jwt_identity()

    user = get_user_by_id(int(user_id))

    if user is None:
        return jsonify({
            "status": "error",
            "message": "User account is unavailable."
        }), 401

    return jsonify({
        "status": "success",
        "user": {
            "user_id": user.user_id,
            "name": user.name,
            "email": user.email,
            "role": user.role.role_name,
            "warehouse_id": user.warehouse_id,
            "active": user.active
        }
    }), 200


@auth_bp.route("/logout", methods=["POST"])
@jwt_required()
def logout():
    jwt_payload = get_jwt()

    jti = jwt_payload["jti"]
    user_id = int(get_jwt_identity())

    expires_at = datetime.fromtimestamp(
        jwt_payload["exp"],
        tz=timezone.utc
    )

    try:
        existing_token = db.session.execute(
            select(RevokedToken.token_id).where(
                RevokedToken.jti == jti
            )
        ).scalar_one_or_none()

        if existing_token is None:
            revoked_token = RevokedToken(
                jti=jti,
                user_id=user_id,
                expires_at=expires_at
            )

            db.session.add(revoked_token)
            db.session.commit()

        return jsonify({
            "status": "success",
            "message": "Logout successful."
        }), 200

    except Exception:
        db.session.rollback()

        return jsonify({
            "status": "error",
            "message": "Unable to complete logout."
        }), 500
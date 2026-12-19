from flask_sqlalchemy import SQLAlchemy
from flask_migrate import Migrate
from flask_jwt_extended import JWTManager
from sqlalchemy import select

db = SQLAlchemy()
migrate = Migrate()
jwt = JWTManager()


@jwt.token_in_blocklist_loader
def is_token_revoked(jwt_header, jwt_payload):
    from app.models import RevokedToken

    jti = jwt_payload["jti"]

    revoked_token = db.session.execute(
        select(RevokedToken.token_id).where(
            RevokedToken.jti == jti
        )
    ).scalar_one_or_none()

    return revoked_token is not None
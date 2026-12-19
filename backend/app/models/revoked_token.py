from app.extensions import db


class RevokedToken(db.Model):
    __tablename__ = "revoked_token"
    __table_args__ = {"schema": "mwrs"}

    token_id = db.Column(
        db.BigInteger,
        primary_key=True,
        autoincrement=True
    )

    jti = db.Column(
        db.String(36),
        nullable=False,
        unique=True
    )

    user_id = db.Column(
        db.BigInteger,
        db.ForeignKey("mwrs.app_user.user_id"),
        nullable=False
    )

    revoked_at = db.Column(
        db.DateTime(timezone=True),
        nullable=False,
        server_default=db.func.now()
    )

    expires_at = db.Column(
        db.DateTime(timezone=True),
        nullable=False
    )

    user = db.relationship("User")

    def __repr__(self):
        return f"<RevokedToken {self.token_id}: {self.jti}>"

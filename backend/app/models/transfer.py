from app.extensions import db


class Transfer(db.Model):
    __tablename__ = "transfer"
    __table_args__ = {"schema": "mwrs"}

    transfer_id = db.Column(db.BigInteger, primary_key=True)

    request_id = db.Column(
        db.BigInteger,
        db.ForeignKey("mwrs.shortage_request.request_id"),
        nullable=False
    )

    status = db.Column(
        db.String(28),
        nullable=False,
        default="PROPOSED"
    )

    approved_by = db.Column(
        db.BigInteger,
        db.ForeignKey("mwrs.app_user.user_id"),
        nullable=True
    )

    approved_at = db.Column(db.DateTime(timezone=True))

    idempotency_key = db.Column(db.String(200))

    created_at = db.Column(
        db.DateTime(timezone=True),
        nullable=False
    )

    updated_at = db.Column(
        db.DateTime(timezone=True),
        nullable=False
    )

    rejected_by = db.Column(
        db.BigInteger,
        db.ForeignKey("mwrs.app_user.user_id"),
        nullable=True
    )

    rejected_at = db.Column(db.DateTime(timezone=True))

    request = db.relationship("ShortageRequest")
    approver = db.relationship("User", foreign_keys=[approved_by])
    rejector = db.relationship("User", foreign_keys=[rejected_by])

    def __repr__(self):
        return f"<Transfer {self.transfer_id}: {self.status}>"
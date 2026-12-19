from app.extensions import db


class ShortageRequest(db.Model):
    __tablename__ = "shortage_request"
    __table_args__ = {"schema": "mwrs"}

    request_id = db.Column(db.BigInteger, primary_key=True)

    destination_warehouse_id = db.Column(
        db.BigInteger,
        db.ForeignKey("mwrs.warehouse.warehouse_id"),
        nullable=False
    )

    requested_by = db.Column(
        db.BigInteger,
        db.ForeignKey("mwrs.app_user.user_id"),
        nullable=True
    )

    priority = db.Column(
        db.String(20),
        nullable=False,
        default="MEDIUM"
    )

    required_by = db.Column(
        db.DateTime(timezone=True),
        nullable=True
    )

    status = db.Column(
        db.String(24),
        nullable=False,
        default="OPEN"
    )

    notes = db.Column(db.Text)

    created_at = db.Column(
        db.DateTime(timezone=True),
        nullable=False
    )

    updated_at = db.Column(
        db.DateTime(timezone=True),
        nullable=False
    )

    destination_warehouse = db.relationship("Warehouse")
    requester = db.relationship("User")

    def __repr__(self):
        return f"<ShortageRequest {self.request_id}: {self.status}>"
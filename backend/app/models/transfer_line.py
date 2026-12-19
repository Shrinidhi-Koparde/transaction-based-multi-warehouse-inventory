from app.extensions import db


class TransferLine(db.Model):
    __tablename__ = "transfer_line"
    __table_args__ = {"schema": "mwrs"}

    transfer_line_id = db.Column(
        db.BigInteger,
        primary_key=True
    )

    transfer_id = db.Column(
        db.BigInteger,
        db.ForeignKey("mwrs.transfer.transfer_id"),
        nullable=False
    )

    request_id = db.Column(
        db.BigInteger,
        db.ForeignKey("mwrs.shortage_request.request_id"),
        nullable=False
    )

    request_line_id = db.Column(
        db.BigInteger,
        db.ForeignKey("mwrs.shortage_request_line.request_line_id"),
        nullable=False
    )

    product_id = db.Column(
        db.BigInteger,
        db.ForeignKey("mwrs.product.product_id"),
        nullable=False
    )

    planned_qty = db.Column(
        db.Numeric(14, 3),
        nullable=False
    )

    unit = db.Column(
        db.String(30),
        nullable=False
    )

    created_at = db.Column(
        db.DateTime(timezone=True),
        nullable=False
    )

    transfer = db.relationship("Transfer")
    request = db.relationship("ShortageRequest")
    request_line = db.relationship("ShortageRequestLine")
    product = db.relationship("Product")

    def __repr__(self):
        return (
            f"<TransferLine {self.transfer_line_id}: "
            f"product={self.product_id}, "
            f"planned={self.planned_qty}>"
        )
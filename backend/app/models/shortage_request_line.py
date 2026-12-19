from app.extensions import db


class ShortageRequestLine(db.Model):
    __tablename__ = "shortage_request_line"
    __table_args__ = {"schema": "mwrs"}

    request_line_id = db.Column(db.BigInteger, primary_key=True)

    request_id = db.Column(
        db.BigInteger,
        db.ForeignKey("mwrs.shortage_request.request_id"),
        nullable=False
    )

    product_id = db.Column(
        db.BigInteger,
        db.ForeignKey("mwrs.product.product_id"),
        nullable=False
    )

    required_qty = db.Column(
        db.Numeric(14, 3),
        nullable=False
    )

    fulfilled_qty = db.Column(
        db.Numeric(14, 3),
        nullable=False,
        default=0
    )

    unit = db.Column(
        db.String(30),
        nullable=False
    )

    status = db.Column(
        db.String(24),
        nullable=False,
        default="OPEN"
    )

    created_at = db.Column(
        db.DateTime(timezone=True),
        nullable=False
    )

    request = db.relationship("ShortageRequest")
    product = db.relationship("Product")

    @property
    def remaining_qty(self):
        return self.required_qty - self.fulfilled_qty

    def __repr__(self):
        return (
            f"<ShortageRequestLine {self.request_line_id}: "
            f"product={self.product_id}, "
            f"required={self.required_qty}>"
        )
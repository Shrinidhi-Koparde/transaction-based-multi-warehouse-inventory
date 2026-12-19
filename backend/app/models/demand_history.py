from app.extensions import db


class DemandHistory(db.Model):
    __tablename__ = "demand_history"
    __table_args__ = {"schema": "mwrs"}

    history_id = db.Column(db.BigInteger, primary_key=True)

    warehouse_id = db.Column(
        db.BigInteger,
        db.ForeignKey("mwrs.warehouse.warehouse_id"),
        nullable=False
    )

    product_id = db.Column(
        db.BigInteger,
        db.ForeignKey("mwrs.product.product_id"),
        nullable=False
    )

    demand_qty = db.Column(
        db.Numeric(14, 3),
        nullable=False
    )

    recorded_at = db.Column(
        db.DateTime(timezone=True),
        nullable=False
    )

    source = db.Column(db.String(80))

    created_at = db.Column(
        db.DateTime(timezone=True),
        nullable=False
    )

    warehouse = db.relationship("Warehouse")
    product = db.relationship("Product")

    def __repr__(self):
        return (
            f"<DemandHistory {self.history_id}: "
            f"product={self.product_id}, "
            f"demand={self.demand_qty}>"
        )
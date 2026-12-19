from app.extensions import db


class Inventory(db.Model):
    __tablename__ = "inventory"
    __table_args__ = {"schema": "mwrs"}

    inventory_id = db.Column(db.BigInteger, primary_key=True)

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

    on_hand = db.Column(
        db.Numeric(14, 3),
        nullable=False,
        default=0
    )

    reserved = db.Column(
        db.Numeric(14, 3),
        nullable=False,
        default=0
    )

    in_transit = db.Column(
        db.Numeric(14, 3),
        nullable=False,
        default=0
    )

    safety_stock_override = db.Column(
        db.Numeric(14, 3),
        nullable=True
    )

    version = db.Column(
        db.BigInteger,
        nullable=False,
        default=1
    )

    updated_at = db.Column(
        db.DateTime(timezone=True),
        nullable=False
    )

    warehouse = db.relationship("Warehouse")
    product = db.relationship("Product")

    @property
    def available_stock(self):
        safety_stock = (
            self.safety_stock_override
            if self.safety_stock_override is not None
            else self.product.default_safety_stock
        )

        return max(
            0,
            self.on_hand - self.reserved - safety_stock
        )

    def __repr__(self):
        return (
            f"<Inventory warehouse={self.warehouse_id}, "
            f"product={self.product_id}, "
            f"on_hand={self.on_hand}>"
        )
from app.extensions import db


class Product(db.Model):
    __tablename__ = "product"
    __table_args__ = {"schema": "mwrs"}

    product_id = db.Column(db.BigInteger, primary_key=True)

    product_name = db.Column(
        db.String(180),
        nullable=False
    )

    category = db.Column(db.String(100))

    unit = db.Column(
        db.String(30),
        nullable=False
    )

    default_safety_stock = db.Column(
        db.Numeric(14, 3),
        nullable=False,
        default=0
    )

    active = db.Column(
        db.Boolean,
        nullable=False,
        default=True
    )

    created_at = db.Column(
        db.DateTime(timezone=True),
        nullable=False
    )

    def __repr__(self):
        return f"<Product {self.product_id}: {self.product_name}>"
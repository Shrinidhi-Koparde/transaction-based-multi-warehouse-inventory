from app.extensions import db


class Warehouse(db.Model):
    __tablename__ = "warehouse"
    __table_args__ = {"schema": "mwrs"}

    warehouse_id = db.Column(db.BigInteger, primary_key=True)

    warehouse_name = db.Column(
        db.String(150),
        nullable=False
    )

    tier = db.Column(db.String(40))
    region = db.Column(db.String(100))
    division = db.Column(db.String(100))

    city = db.Column(
        db.String(100),
        nullable=False
    )

    latitude = db.Column(db.Numeric(9, 6))
    longitude = db.Column(db.Numeric(9, 6))

    status = db.Column(
        db.String(20),
        nullable=False,
        default="ACTIVE"
    )

    created_at = db.Column(
        db.DateTime(timezone=True),
        nullable=False
    )

    def __repr__(self):
        return f"<Warehouse {self.warehouse_id}: {self.warehouse_name}>"
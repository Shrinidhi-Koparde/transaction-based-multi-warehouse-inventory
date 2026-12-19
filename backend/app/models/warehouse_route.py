from sqlalchemy import CheckConstraint, UniqueConstraint
from sqlalchemy import ForeignKey, Numeric, BigInteger, Boolean, DateTime, text
from sqlalchemy.orm import relationship

from app.extensions import db


class WarehouseRoute(db.Model):
    __tablename__ = "warehouse_route"
    __table_args__ = (
        CheckConstraint(
            "from_warehouse_id <> to_warehouse_id",
            name="warehouse_route_check"
        ),
        CheckConstraint(
            "distance >= 0",
            name="warehouse_route_distance_check"
        ),
        CheckConstraint(
            "travel_time IS NULL OR travel_time >= 0",
            name="warehouse_route_travel_time_check"
        ),
        CheckConstraint(
            "cost IS NULL OR cost >= 0",
            name="warehouse_route_cost_check"
        ),
        UniqueConstraint(
            "from_warehouse_id",
            "to_warehouse_id",
            name="warehouse_route_from_warehouse_id_to_warehouse_id_key"
        ),
        {"schema": "mwrs"}
    )

    route_id = db.Column(BigInteger, primary_key=True)

    from_warehouse_id = db.Column(
        BigInteger,
        ForeignKey(
            "mwrs.warehouse.warehouse_id",
            ondelete="RESTRICT",
            onupdate="RESTRICT"
        ),
        nullable=False
    )

    to_warehouse_id = db.Column(
        BigInteger,
        ForeignKey(
            "mwrs.warehouse.warehouse_id",
            ondelete="RESTRICT",
            onupdate="RESTRICT"
        ),
        nullable=False
    )

    distance = db.Column(Numeric, nullable=False)
    travel_time = db.Column(Numeric, nullable=True)
    cost = db.Column(Numeric, nullable=True)

    active = db.Column(
        Boolean,
        nullable=False,
        server_default=text("true")
    )

    created_at = db.Column(
        DateTime(timezone=True),
        nullable=False,
        server_default=text("CURRENT_TIMESTAMP")
    )

    source_warehouse = relationship(
        "Warehouse",
        foreign_keys=[from_warehouse_id]
    )

    destination_warehouse = relationship(
        "Warehouse",
        foreign_keys=[to_warehouse_id]
    )
    
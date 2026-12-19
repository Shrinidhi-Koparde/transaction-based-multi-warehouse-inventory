from app.extensions import db


class TransferAllocation(db.Model):
    __tablename__ = "transfer_allocation"
    __table_args__ = {"schema": "mwrs"}

    allocation_id = db.Column(
        db.BigInteger,
        primary_key=True
    )

    transfer_line_id = db.Column(
        db.BigInteger,
        db.ForeignKey("mwrs.transfer_line.transfer_line_id"),
        nullable=False
    )

    source_warehouse_id = db.Column(
        db.BigInteger,
        db.ForeignKey("mwrs.warehouse.warehouse_id"),
        nullable=False
    )

    allocated_qty = db.Column(
        db.Numeric(14, 3),
        nullable=False
    )

    reserved_qty = db.Column(
        db.Numeric(14, 3),
        nullable=False,
        default=0
    )

    released_qty = db.Column(
        db.Numeric(14, 3),
        nullable=False,
        default=0
    )

    picked_qty = db.Column(
        db.Numeric(14, 3),
        nullable=False,
        default=0
    )

    received_qty = db.Column(
        db.Numeric(14, 3),
        nullable=False,
        default=0
    )

    status = db.Column(
        db.String(24),
        nullable=False,
        default="ALLOCATED"
    )

    score = db.Column(db.Numeric(7, 3))

    created_at = db.Column(
        db.DateTime(timezone=True),
        nullable=False
    )

    updated_at = db.Column(
        db.DateTime(timezone=True),
        nullable=False
    )

    lost_qty = db.Column(
        db.Numeric(14, 3),
        nullable=False,
        default=0
    )

    damaged_qty = db.Column(
        db.Numeric(14, 3),
        nullable=False,
        default=0
    )

    missing_qty = db.Column(
        db.Numeric(14, 3),
        nullable=False,
        default=0
    )

    transfer_line = db.relationship("TransferLine")
    source_warehouse = db.relationship("Warehouse")

    @property
    def pending_receipt_qty(self):
        return (
            self.picked_qty
            - self.received_qty
            - self.lost_qty
            - self.damaged_qty
        )

    def __repr__(self):
        return (
            f"<TransferAllocation {self.allocation_id}: "
            f"source={self.source_warehouse_id}, "
            f"allocated={self.allocated_qty}, "
            f"status={self.status}>"
        )
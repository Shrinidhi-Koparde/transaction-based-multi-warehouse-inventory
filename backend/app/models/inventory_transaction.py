from app.extensions import db
from sqlalchemy.dialects.postgresql import JSONB


class InventoryTransaction(db.Model):
    __tablename__ = "inventory_transaction"
    __table_args__ = {"schema": "mwrs"}

    transaction_id = db.Column(
        db.BigInteger,
        primary_key=True
    )

    transfer_id = db.Column(
        db.BigInteger,
        db.ForeignKey("mwrs.transfer.transfer_id"),
        nullable=True
    )

    allocation_id = db.Column(
        db.BigInteger,
        db.ForeignKey("mwrs.transfer_allocation.allocation_id"),
        nullable=True
    )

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

    transaction_type = db.Column(
        db.String(32),
        nullable=False
    )

    quantity = db.Column(
        db.Numeric(14, 3),
        nullable=False
    )

    idempotency_key = db.Column(
        db.String(200),
        nullable=False
    )

    before_state = db.Column(
        JSONB,
        nullable=False
    )

    after_state = db.Column(
        JSONB,
        nullable=False
    )

    actor_id = db.Column(
        db.BigInteger,
        db.ForeignKey("mwrs.app_user.user_id"),
        nullable=True
    )

    reason = db.Column(db.Text)

    created_at = db.Column(
        db.DateTime(timezone=True),
        nullable=False
    )

    warehouse = db.relationship("Warehouse")
    product = db.relationship("Product")
    transfer = db.relationship("Transfer")
    allocation = db.relationship("TransferAllocation")
    actor = db.relationship("User")

    def __repr__(self):
        return (
            f"<InventoryTransaction {self.transaction_id}: "
            f"type={self.transaction_type}, "
            f"quantity={self.quantity}>"
        )
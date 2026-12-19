from app.extensions import db


class TransferDiscrepancy(db.Model):
    __tablename__ = "transfer_discrepancy"
    __table_args__ = {"schema": "mwrs"}

    discrepancy_id = db.Column(
        db.BigInteger,
        primary_key=True
    )

    allocation_id = db.Column(
        db.BigInteger,
        db.ForeignKey("mwrs.transfer_allocation.allocation_id"),
        nullable=False
    )

    discrepancy_type = db.Column(
        db.String(20),
        nullable=False
    )

    quantity = db.Column(
        db.Numeric(14, 3),
        nullable=False
    )

    reported_by = db.Column(
        db.BigInteger,
        db.ForeignKey("mwrs.app_user.user_id")
    )

    reason = db.Column(db.Text, nullable=False)

    status = db.Column(
        db.String(20),
        nullable=False,
        default="OPEN"
    )

    resolution = db.Column(db.Text)

    resolved_by = db.Column(
        db.BigInteger,
        db.ForeignKey("mwrs.app_user.user_id")
    )

    resolved_at = db.Column(db.DateTime(timezone=True))

    created_at = db.Column(
        db.DateTime(timezone=True),
        nullable=False
    )

    discovery_stage = db.Column(db.String(30))

    reviewed_by = db.Column(
        db.BigInteger,
        db.ForeignKey("mwrs.app_user.user_id")
    )

    reviewed_at = db.Column(db.DateTime(timezone=True))

    rejected_by = db.Column(
        db.BigInteger,
        db.ForeignKey("mwrs.app_user.user_id")
    )

    rejected_at = db.Column(db.DateTime(timezone=True))

    allocation = db.relationship("TransferAllocation")

    reporter = db.relationship(
        "User",
        foreign_keys=[reported_by]
    )

    resolver = db.relationship(
        "User",
        foreign_keys=[resolved_by]
    )

    reviewer = db.relationship(
        "User",
        foreign_keys=[reviewed_by]
    )

    rejector = db.relationship(
        "User",
        foreign_keys=[rejected_by]
    )

    def __repr__(self):
        return (
            f"<TransferDiscrepancy {self.discrepancy_id}: "
            f"type={self.discrepancy_type}, "
            f"status={self.status}>"
        )
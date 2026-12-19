from app.extensions import db
from sqlalchemy.dialects.postgresql import JSONB


class AuditLog(db.Model):
    __tablename__ = "audit_log"
    __table_args__ = {"schema": "mwrs"}

    audit_id = db.Column(
        db.BigInteger,
        primary_key=True
    )

    actor_id = db.Column(
        db.BigInteger,
        db.ForeignKey("mwrs.app_user.user_id"),
        nullable=True
    )

    action = db.Column(
        db.String(80),
        nullable=False
    )

    entity_type = db.Column(
        db.String(80),
        nullable=False
    )

    entity_id = db.Column(db.BigInteger)

    before_state = db.Column(JSONB)
    after_state = db.Column(JSONB)

    reason = db.Column(db.Text)

    created_at = db.Column(
        db.DateTime(timezone=True),
        nullable=False
    )

    actor = db.relationship("User")

    def __repr__(self):
        return (
            f"<AuditLog {self.audit_id}: "
            f"action={self.action}, "
            f"entity={self.entity_type}>"
        )
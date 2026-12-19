from app.extensions import db


class Permission(db.Model):
    __tablename__ = "permission"
    __table_args__ = {"schema": "mwrs"}

    permission_id = db.Column(db.BigInteger, primary_key=True)
    permission_code = db.Column(db.String(100), unique=True, nullable=False)
    description = db.Column(db.Text, nullable=True)
    active = db.Column(db.Boolean, nullable=False, default=True)
    created_at = db.Column(
        db.DateTime(timezone=True),
        nullable=False
    )

    def __repr__(self):
        return f"<Permission {self.permission_id}: {self.permission_code}>"
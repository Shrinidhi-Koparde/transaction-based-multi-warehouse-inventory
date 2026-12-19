from app.extensions import db


class Role(db.Model):
    __tablename__ = "role"
    __table_args__ = {"schema": "mwrs"}

    role_id = db.Column(db.BigInteger, primary_key=True)
    role_name = db.Column(db.String(60), unique=True, nullable=False)
    description = db.Column(db.Text, nullable=True)
    active = db.Column(db.Boolean, nullable=False, default=True)
    created_at = db.Column(
        db.DateTime(timezone=True),
        nullable=False
    )

    users = db.relationship("User", back_populates="role")

    def __repr__(self):
        return f"<Role {self.role_id}: {self.role_name}>"
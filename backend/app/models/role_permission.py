from app.extensions import db


class RolePermission(db.Model):
    __tablename__ = "role_permission"
    __table_args__ = {"schema": "mwrs"}

    role_id = db.Column(
        db.BigInteger,
        db.ForeignKey("mwrs.role.role_id"),
        primary_key=True
    )

    permission_id = db.Column(
        db.BigInteger,
        db.ForeignKey("mwrs.permission.permission_id"),
        primary_key=True
    )

    access_scope = db.Column(
        db.String(30),
        nullable=False
    )

    created_at = db.Column(
        db.DateTime(timezone=True),
        nullable=False
    )

    role = db.relationship("Role")
    permission = db.relationship("Permission")

    def __repr__(self):
        return (
            f"<RolePermission role={self.role_id}, "
            f"permission={self.permission_id}, "
            f"scope={self.access_scope}>"
        )
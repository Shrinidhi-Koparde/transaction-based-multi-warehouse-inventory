from sqlalchemy import select

from app.extensions import db
from app.models import Warehouse


def get_all_warehouses():
    statement = (
        select(Warehouse)
        .order_by(Warehouse.warehouse_id.asc())
    )

    return db.session.execute(statement).scalars().all()


def get_warehouse_by_id(warehouse_id):
    return db.session.get(Warehouse, warehouse_id)


def get_warehouses_by_status(status):
    statement = (
        select(Warehouse)
        .where(Warehouse.status == status)
        .order_by(Warehouse.warehouse_id.asc())
    )

    return db.session.execute(statement).scalars().all()


def get_active_warehouses():
    return get_warehouses_by_status("ACTIVE")


def serialize_warehouse(warehouse):
    return {
        "warehouse_id": warehouse.warehouse_id,
        "warehouse_name": warehouse.warehouse_name,
        "tier": warehouse.tier,
        "region": warehouse.region,
        "division": warehouse.division,
        "city": warehouse.city,
        "latitude": (
            float(warehouse.latitude)
            if warehouse.latitude is not None
            else None
        ),
        "longitude": (
            float(warehouse.longitude)
            if warehouse.longitude is not None
            else None
        ),
        "status": warehouse.status,
        "created_at": (
            warehouse.created_at.isoformat()
            if warehouse.created_at
            else None
        )
    }
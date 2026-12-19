from sqlalchemy import select

from app.extensions import db
from app.models import Inventory


def get_all_inventory():
    """Return all inventory records."""
    statement = (
        select(Inventory)
        .order_by(Inventory.inventory_id.asc())
    )
    return db.session.execute(statement).scalars().all()


def get_inventory_by_id(inventory_id):
    """Return an inventory record by its primary key."""
    return db.session.get(Inventory, inventory_id)


def get_inventory_by_warehouse(warehouse_id):
    """Return all inventory records belonging to a warehouse."""
    statement = (
        select(Inventory)
        .where(Inventory.warehouse_id == warehouse_id)
        .order_by(Inventory.product_id.asc())
    )
    return db.session.execute(statement).scalars().all()


def get_inventory_by_product(product_id):
    """Return inventory records for a particular product."""
    statement = (
        select(Inventory)
        .where(Inventory.product_id == product_id)
        .order_by(Inventory.warehouse_id.asc())
    )
    return db.session.execute(statement).scalars().all()


def get_inventory_for_warehouse_product(warehouse_id, product_id):
    """Return inventory for a specific warehouse-product combination."""
    statement = select(Inventory).where(
        Inventory.warehouse_id == warehouse_id,
        Inventory.product_id == product_id
    )

    return db.session.execute(statement).scalar_one_or_none()


def get_low_stock_inventory():
    """
    Return inventory records where available stock is at or below
    the applicable safety stock threshold.

    Available stock is calculated as:
    on_hand - reserved - safety_stock.
    """
    inventory_records = get_all_inventory()

    return [
        item for item in inventory_records
        if item.available_stock <= 0
    ]


def serialize_inventory(inventory):
    """Convert an inventory model into a JSON-friendly dictionary."""
    safety_stock = (
        inventory.safety_stock_override
        if inventory.safety_stock_override is not None
        else inventory.product.default_safety_stock
    )

    return {
        "inventory_id": inventory.inventory_id,
        "warehouse_id": inventory.warehouse_id,
        "warehouse_name": inventory.warehouse.warehouse_name,
        "product_id": inventory.product_id,
        "product_name": inventory.product.product_name,
        "on_hand": float(inventory.on_hand),
        "reserved": float(inventory.reserved),
        "in_transit": float(inventory.in_transit),
        "safety_stock": float(safety_stock),
        "available_stock": float(inventory.available_stock),
        "version": inventory.version,
        "updated_at": (
            inventory.updated_at.isoformat()
            if inventory.updated_at else None
        )
    }
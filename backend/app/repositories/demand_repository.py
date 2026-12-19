from datetime import date, datetime, time, timedelta

from sqlalchemy import select, func

from app.extensions import db
from app.models import DemandHistory


def get_all_demand_history():
    """Retrieve all demand history records."""
    statement = (
        select(DemandHistory)
        .order_by(DemandHistory.recorded_at.desc())
    )
    return db.session.execute(statement).scalars().all()


def get_demand_by_warehouse(warehouse_id):
    """Retrieve demand history for a particular warehouse."""
    statement = (
        select(DemandHistory)
        .where(DemandHistory.warehouse_id == warehouse_id)
        .order_by(DemandHistory.recorded_at.desc())
    )
    return db.session.execute(statement).scalars().all()


def get_demand_by_product(product_id):
    """Retrieve demand history for a particular product."""
    statement = (
        select(DemandHistory)
        .where(DemandHistory.product_id == product_id)
        .order_by(DemandHistory.recorded_at.desc())
    )
    return db.session.execute(statement).scalars().all()


def get_demand_by_warehouse_and_product(warehouse_id, product_id):
    """Retrieve demand history for a warehouse-product combination."""
    statement = (
        select(DemandHistory)
        .where(
            DemandHistory.warehouse_id == warehouse_id,
            DemandHistory.product_id == product_id
        )
        .order_by(DemandHistory.recorded_at.desc())
    )
    return db.session.execute(statement).scalars().all()


def get_demand_between_dates(warehouse_id, product_id, start_date, end_date):
    """
    Retrieve demand records within an inclusive date range.

    start_date and end_date must be datetime.date objects.
    """
    if not isinstance(start_date, date) or isinstance(start_date, datetime):
        raise ValueError("start_date must be a date object")

    if not isinstance(end_date, date) or isinstance(end_date, datetime):
        raise ValueError("end_date must be a date object")

    if start_date > end_date:
        raise ValueError("start_date cannot be after end_date")

    start_datetime = datetime.combine(start_date, time.min)
    end_datetime = datetime.combine(
        end_date + timedelta(days=1),
        time.min
    )

    statement = (
        select(DemandHistory)
        .where(
            DemandHistory.warehouse_id == warehouse_id,
            DemandHistory.product_id == product_id,
            DemandHistory.recorded_at >= start_datetime,
            DemandHistory.recorded_at < end_datetime
        )
        .order_by(DemandHistory.recorded_at.asc())
    )

    return db.session.execute(statement).scalars().all()


def calculate_total_demand(warehouse_id, product_id, start_date, end_date):
    """Calculate total recorded demand within an inclusive date range."""
    records = get_demand_between_dates(
        warehouse_id,
        product_id,
        start_date,
        end_date
    )

    return sum(record.demand_qty for record in records)


def calculate_average_daily_demand(
    warehouse_id,
    product_id,
    start_date,
    end_date
):
    """
    Calculate average daily demand over the calendar date range.

    Days without recorded demand are counted as zero-demand days.
    """
    records = get_demand_between_dates(
        warehouse_id,
        product_id,
        start_date,
        end_date
    )

    total_days = (end_date - start_date).days + 1

    if total_days <= 0:
        raise ValueError("Invalid date range")

    total_demand = sum(record.demand_qty for record in records)

    return float(total_demand / total_days)


def serialize_demand(demand):
    """Convert a demand history record into a JSON-friendly dictionary."""
    return {
        "history_id": demand.history_id,
        "warehouse_id": demand.warehouse_id,
        "warehouse_name": demand.warehouse.warehouse_name,
        "product_id": demand.product_id,
        "product_name": demand.product.product_name,
        "demand_qty": float(demand.demand_qty),
        "recorded_at": (
            demand.recorded_at.isoformat()
            if demand.recorded_at else None
        ),
        "source": demand.source,
        "created_at": (
            demand.created_at.isoformat()
            if demand.created_at else None
        )
    }
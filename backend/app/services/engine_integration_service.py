from datetime import date, timedelta
from decimal import Decimal

from app.extensions import db
from app.models import Inventory, Warehouse, WarehouseRoute

from app.repositories.demand_repository import (
    calculate_average_daily_demand,
    get_demand_between_dates
)

from app.engines.e1_inventory_analysis import execute_e1
from app.engines.e2_warehouse_optimization import (
    execute_e2,
    dijkstra
)


def _to_number(value):
    """Convert database numeric values into Python floats."""
    return float(value) if value is not None else 0.0


def _build_route_graph():
    """Build a directed graph using active warehouse routes."""
    routes = db.session.execute(
        db.select(WarehouseRoute).where(
            WarehouseRoute.active.is_(True)
        )
    ).scalars().all()

    graph = {}

    for route in routes:
        source = str(route.from_warehouse_id)
        destination = str(route.to_warehouse_id)

        graph.setdefault(source, {})
        graph.setdefault(destination, {})

        graph[source][destination] = _to_number(route.distance)

    return graph


def _get_active_warehouse_ids():
    """Return IDs of active warehouses."""
    warehouses = db.session.execute(
        db.select(Warehouse.warehouse_id).where(
            Warehouse.status == "ACTIVE"
        )
    ).scalars().all()

    return {str(warehouse_id) for warehouse_id in warehouses}


def evaluate_inventory_and_optimize(
    warehouse_id,
    product_id,
    ordering_cost,
    holding_cost,
    lead_time_days,
    demand_lookback_days=30
):
    """
    Execute E1 inventory analysis and E2 warehouse optimization.

    Ordering cost, holding cost and lead time must be supplied
    by the caller because they are not stored in the current
    product or inventory database models.
    """

    if demand_lookback_days <= 0:
        raise ValueError("Demand lookback period must be positive")

    if ordering_cost < 0 or holding_cost <= 0:
        raise ValueError("Invalid ordering or holding cost")

    if lead_time_days < 0:
        raise ValueError("Lead time cannot be negative")

    warehouse_id = int(warehouse_id)
    product_id = int(product_id)

    destination = db.session.execute(
        db.select(Warehouse).where(
            Warehouse.warehouse_id == warehouse_id,
            Warehouse.status == "ACTIVE"
        )
    ).scalar_one_or_none()

    if destination is None:
        raise ValueError("Active destination warehouse not found")

    destination_inventory = db.session.execute(
        db.select(Inventory).where(
            Inventory.warehouse_id == warehouse_id,
            Inventory.product_id == product_id
        )
    ).scalar_one_or_none()

    if destination_inventory is None:
        raise ValueError("Destination inventory record not found")

    if not destination_inventory.product.active:
        raise ValueError("Product is inactive")

    today = date.today()
    start_date = today - timedelta(days=demand_lookback_days - 1)

    demand_records = get_demand_between_dates(
        warehouse_id,
        product_id,
        start_date,
        today
    )

    average_daily_demand = (
        calculate_average_daily_demand(
            warehouse_id,
            product_id,
            start_date,
            today
        )
    )

    annual_demand = average_daily_demand * 365

    current_inventory = _to_number(
        destination_inventory.on_hand
        - destination_inventory.reserved
    )

    safety_stock = (
        destination_inventory.safety_stock_override
        if destination_inventory.safety_stock_override is not None
        else destination_inventory.product.default_safety_stock
    )

    e1_result = execute_e1(
        warehouse_id=str(warehouse_id),
        product_id=str(product_id),
        current_inventory=current_inventory,
        average_daily_demand=average_daily_demand,
        annual_demand=annual_demand,
        ordering_cost=float(ordering_cost),
        holding_cost=float(holding_cost),
        lead_time_days=float(lead_time_days),
        safety_stock=_to_number(safety_stock)
    )

    result = {
        "status": "E1_COMPLETED",
        "e1": e1_result,
        "e2": None,
        "optimization_ready": False,
        "message": None
    }

    if not e1_result["transfer_required"]:
        result["message"] = "No immediate transfer required"
        return result

    required_quantity = int(
        e1_result["shortage_quantity"]
    )

    if required_quantity <= 0:
        result["message"] = "Calculated shortage is below one unit"
        return result

    active_warehouse_ids = _get_active_warehouse_ids()
    graph = _build_route_graph()

    destination_id = str(warehouse_id)

    source_inventory = db.session.execute(
        db.select(Inventory).where(
            Inventory.product_id == product_id,
            Inventory.warehouse_id != warehouse_id
        )
    ).scalars().all()

    eligible_sources = []

    for inventory in source_inventory:

        source_id = str(inventory.warehouse_id)

        if source_id not in active_warehouse_ids:
            continue

        available_stock = (
            inventory.on_hand
            - inventory.reserved
            - (
                inventory.safety_stock_override
                if inventory.safety_stock_override is not None
                else inventory.product.default_safety_stock
            )
        )

        available_stock = max(
            Decimal("0"),
            available_stock
        )

        if available_stock <= 0:
            continue

        route_result = dijkstra(
            graph,
            source_id,
            destination_id
        )

        if not route_result["reachable"]:
            continue

        eligible_sources.append({
            "warehouse_id": source_id,
            "product_id": str(product_id),
            "available_stock": int(available_stock),
            "distance_km": route_result["distance"],
            "successful_transfers": 0,
            "total_transfers": 0
        })

    e2_result = execute_e2(
        warehouses=eligible_sources,
        destination_id=destination_id,
        product_id=str(product_id),
        destination_doi=e1_result["doi"],
        required_quantity=required_quantity,
        graph=graph
    )

    allocation = e2_result["allocation"]

    routes_reachable = all(
        route["reachable"]
        for route in e2_result.get("routes", [])
    )

    optimization_ready = (
        allocation["complete"]
        and routes_reachable
        and len(allocation["allocations"]) > 0
    )

    result.update({
        "status": "OPTIMIZATION_COMPLETED",
        "e2": e2_result,
        "optimization_ready": optimization_ready,
        "message": (
            "Feasible allocation and routes found"
            if optimization_ready
            else "Optimization completed, but allocation or route validation failed"
        )
    })

    return result
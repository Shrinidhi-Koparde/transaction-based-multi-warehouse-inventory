from .doi import calculate_doi, classify_inventory
from .eoq import calculate_eoq, calculate_reorder_point


def analyze_inventory(
    warehouse_id: str,
    product_id: str,
    current_inventory: float,
    average_daily_demand: float,
    annual_demand: float,
    ordering_cost: float,
    holding_cost: float,
    lead_time_days: float,
    safety_stock: float
) -> dict:

    # -----------------------------------------
    # 1. DOI CALCULATION
    # -----------------------------------------

    doi = calculate_doi(
        current_inventory,
        average_daily_demand
    )

    # -----------------------------------------
    # 2. INVENTORY CLASSIFICATION
    # -----------------------------------------

    inventory_status = classify_inventory(doi)

    # -----------------------------------------
    # 3. EOQ CALCULATION
    # -----------------------------------------

    eoq = calculate_eoq(
        annual_demand,
        ordering_cost,
        holding_cost
    )

    # -----------------------------------------
    # 4. REORDER POINT
    # -----------------------------------------

    reorder_point = calculate_reorder_point(
        average_daily_demand,
        lead_time_days,
        safety_stock
    )

    # -----------------------------------------
    # 5. SHORTAGE CALCULATION
    # -----------------------------------------

    shortage_quantity = max(
        0,
        reorder_point - current_inventory
    )

    shortage_quantity = round(shortage_quantity, 2)

    # -----------------------------------------
    # 6. REPLENISHMENT DECISION
    # -----------------------------------------

    immediate_replenishment = (
        inventory_status == "CRITICAL"
    )

    upcoming_replenishment = (
        inventory_status == "REPLENISHMENT_REQUIRED"
    )

    transfer_required = (
        immediate_replenishment
        and shortage_quantity > 0
    )

    # -----------------------------------------
    # 7. RETURN RESULTS
    # -----------------------------------------

    return {

        "warehouse_id": warehouse_id,
        "product_id": product_id,

        "current_inventory": current_inventory,
        "average_daily_demand": average_daily_demand,

        "doi": doi,
        "inventory_status": inventory_status,

        "eoq": eoq,
        "reorder_point": reorder_point,

        "shortage_quantity": shortage_quantity,

        "immediate_replenishment": immediate_replenishment,
        "upcoming_replenishment": upcoming_replenishment,

        "transfer_required": transfer_required
    }
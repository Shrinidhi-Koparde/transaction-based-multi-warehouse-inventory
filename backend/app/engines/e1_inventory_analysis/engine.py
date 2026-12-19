from .inventory_analysis import analyze_inventory


def execute_e1(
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

    return analyze_inventory(
        warehouse_id=warehouse_id,
        product_id=product_id,
        current_inventory=current_inventory,
        average_daily_demand=average_daily_demand,
        annual_demand=annual_demand,
        ordering_cost=ordering_cost,
        holding_cost=holding_cost,
        lead_time_days=lead_time_days,
        safety_stock=safety_stock
    )
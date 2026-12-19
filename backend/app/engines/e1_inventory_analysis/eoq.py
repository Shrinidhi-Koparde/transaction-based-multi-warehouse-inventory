import math


def calculate_eoq(
    annual_demand: float,
    ordering_cost: float,
    holding_cost: float
) -> int:

    if annual_demand < 0:
        raise ValueError("Annual demand cannot be negative")

    if ordering_cost < 0:
        raise ValueError("Ordering cost cannot be negative")

    if holding_cost <= 0:
        raise ValueError("Holding cost must be greater than zero")

    if annual_demand == 0 or ordering_cost == 0:
        return 0

    eoq = math.sqrt(
        (2 * annual_demand * ordering_cost) / holding_cost
    )

    return round(eoq)


def calculate_reorder_point(
    average_daily_demand: float,
    lead_time_days: float,
    safety_stock: float
) -> float:

    if average_daily_demand < 0:
        raise ValueError("Demand cannot be negative")

    if lead_time_days < 0:
        raise ValueError("Lead time cannot be negative")

    if safety_stock < 0:
        raise ValueError("Safety stock cannot be negative")

    reorder_point = (
        average_daily_demand * lead_time_days
        + safety_stock
    )

    return round(reorder_point, 2)
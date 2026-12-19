def calculate_doi(
    current_inventory: float,
    average_daily_demand: float
) -> float:
    if current_inventory < 0:
        raise ValueError("Inventory cannot be negative")

    if average_daily_demand < 0:
        raise ValueError("Demand cannot be negative")

    if average_daily_demand == 0:
        return float("inf")

    return round(current_inventory / average_daily_demand, 2)

def classify_inventory(
    doi: float,
    critical_threshold: float = 1.0,
    replenishment_threshold: float = 3.0
) -> str:

    if critical_threshold <= 0:
        raise ValueError("Critical threshold must be positive")

    if replenishment_threshold <= 0:
        raise ValueError("Replenishment threshold must be positive")

    if critical_threshold >= replenishment_threshold:
        raise ValueError(
            "Critical threshold must be less than replenishment threshold"
        )

    if doi <= critical_threshold:
        return "CRITICAL"

    elif doi <= replenishment_threshold:
        return "REPLENISHMENT_REQUIRED"

    else:
        return "NORMAL"
def demand_urgency_score(destination_doi: float) -> float:

    if destination_doi < 0:
        raise ValueError("DOI cannot be negative")

    if destination_doi <= 1:
        return 1.0

    if destination_doi == float("inf"):
        return 0.0

    return min(1.0, 1.0 / destination_doi)


def distance_score(distance_km: float) -> float:

    if distance_km < 0:
        raise ValueError("Distance cannot be negative")

    return 1 / (1 + distance_km / 100)


def capacity_score(
    available_stock: int,
    required_quantity: int
) -> float:

    if available_stock < 0:
        raise ValueError("Available stock cannot be negative")

    if required_quantity <= 0:
        raise ValueError("Required quantity must be positive")

    return min(
        1.0,
        available_stock / required_quantity
    )


def reliability_score(
    successful_transfers: int,
    total_transfers: int
) -> float:

    if successful_transfers < 0 or total_transfers < 0:
        raise ValueError("Transfer counts cannot be negative")

    if successful_transfers > total_transfers:
        raise ValueError(
            "Successful transfers cannot exceed total transfers"
        )

    if total_transfers == 0:
        return 0.5

    return successful_transfers / total_transfers


def calculate_weighted_score(
    demand: float,
    distance: float,
    capacity: float,
    reliability: float
) -> float:

    score = (
        0.40 * demand
        + 0.25 * distance
        + 0.20 * capacity
        + 0.15 * reliability
    )

    return round(score, 4)
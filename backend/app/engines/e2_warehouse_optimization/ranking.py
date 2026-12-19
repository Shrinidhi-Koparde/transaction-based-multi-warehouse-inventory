from .scoring import (
    demand_urgency_score,
    distance_score,
    capacity_score,
    reliability_score,
    calculate_weighted_score
)


def rank_warehouses(
    warehouses: list,
    destination_doi: float,
    required_quantity: int
) -> list:

    ranked = []

    demand_score = demand_urgency_score(destination_doi)

    for warehouse in warehouses:

        dist_score = distance_score(
            warehouse["distance_km"]
        )

        cap_score = capacity_score(
            warehouse["available_stock"],
            required_quantity
        )

        rel_score = reliability_score(
            warehouse["successful_transfers"],
            warehouse["total_transfers"]
        )

        weighted_score = calculate_weighted_score(
            demand_score,
            dist_score,
            cap_score,
            rel_score
        )

        ranked.append({

            "warehouse_id": warehouse["warehouse_id"],
            "product_id": warehouse["product_id"],

            "available_stock": warehouse["available_stock"],
            "distance_km": warehouse["distance_km"],

            "demand_score": round(demand_score, 4),
            "distance_score": round(dist_score, 4),
            "capacity_score": round(cap_score, 4),
            "reliability_score": round(rel_score, 4),

            "weighted_score": weighted_score
        })

    ranked.sort(
        key=lambda x: x["weighted_score"],
        reverse=True
    )

    return ranked
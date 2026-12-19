from .inventory import filter_eligible_warehouses
from .ranking import rank_warehouses
from .allocation import allocate_stock
from .routing import calculate_all_routes


def execute_e2(
    warehouses: list,
    destination_id: str,
    product_id: str,
    destination_doi: float,
    required_quantity: int,
    graph: dict
) -> dict:

    # No optimization if quantity is invalid
    if required_quantity <= 0:

        return {

            "status": "NO_TRANSFER_REQUIRED",

            "destination_warehouse": destination_id,
            "product_id": product_id,

            "ranking": [],
            "allocation": {
                "allocations": [],
                "required_quantity": required_quantity,
                "allocated_quantity": 0,
                "unfulfilled_quantity": 0,
                "complete": True
            },

            "routes": []
        }

    # ----------------------------------
    # 1. Find eligible source warehouses
    # ----------------------------------

    eligible = filter_eligible_warehouses(
        warehouses,
        destination_id,
        product_id
    )

    # ----------------------------------
    # 2. Rank warehouses
    # ----------------------------------

    ranked = rank_warehouses(
        eligible,
        destination_doi,
        required_quantity
    )

    # ----------------------------------
    # 3. Allocate stock
    # ----------------------------------

    allocation_result = allocate_stock(
        ranked,
        required_quantity
    )

    # ----------------------------------
    # 4. Calculate routes
    # ----------------------------------

    routes = calculate_all_routes(
        allocation_result["allocations"],
        destination_id,
        graph
    )

    # ----------------------------------
    # 5. Return result
    # ----------------------------------

    return {

        "status": "OPTIMIZATION_COMPLETED",

        "destination_warehouse": destination_id,
        "product_id": product_id,

        "destination_doi": destination_doi,
        "required_quantity": required_quantity,

        "eligible_warehouses": eligible,

        "ranking": ranked,

        "allocation": allocation_result,

        "routes": routes
    }
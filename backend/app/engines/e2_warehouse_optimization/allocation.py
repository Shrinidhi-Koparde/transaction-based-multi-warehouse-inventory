def allocate_stock(
    ranked_warehouses: list,
    required_quantity: int
) -> dict:

    if required_quantity <= 0:
        raise ValueError("Required quantity must be positive")

    remaining_quantity = required_quantity
    allocations = []

    for warehouse in ranked_warehouses:

        available = warehouse["available_stock"]

        quantity = min(
            available,
            remaining_quantity
        )

        if quantity <= 0:
            continue

        allocations.append({

            "warehouse_id": warehouse["warehouse_id"],
            "product_id": warehouse["product_id"],

            "quantity": quantity,

            "weighted_score": warehouse["weighted_score"]
        })

        remaining_quantity -= quantity

        if remaining_quantity == 0:
            break

    allocated_quantity = (
        required_quantity - remaining_quantity
    )

    return {

        "allocations": allocations,

        "required_quantity": required_quantity,
        "allocated_quantity": allocated_quantity,
        "unfulfilled_quantity": remaining_quantity,

        "complete": remaining_quantity == 0
    }
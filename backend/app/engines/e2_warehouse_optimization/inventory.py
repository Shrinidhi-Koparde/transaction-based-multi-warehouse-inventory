def calculate_available_stock(
    physical_stock: int,
    reserved_stock: int,
    safety_stock: int
) -> int:

    if min(
        physical_stock,
        reserved_stock,
        safety_stock
    ) < 0:

        raise ValueError("Stock values cannot be negative")

    return max(
        0,
        physical_stock - reserved_stock - safety_stock
    )


def filter_eligible_warehouses(
    warehouses: list,
    destination_id: str,
    product_id: str
) -> list:

    eligible = []

    for warehouse in warehouses:

        # Do not select destination warehouse itself
        if warehouse["warehouse_id"] == destination_id:
            continue

        # Product must exist at source
        if warehouse["product_id"] != product_id:
            continue

        # Source must have transferable stock
        if warehouse["available_stock"] <= 0:
            continue

        eligible.append(warehouse)

    return eligible
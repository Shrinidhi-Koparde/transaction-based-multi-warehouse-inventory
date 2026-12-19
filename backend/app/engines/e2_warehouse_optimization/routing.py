import heapq


def dijkstra(graph: dict, start: str, destination: str) -> dict:

    distances = {
        node: float("inf")
        for node in graph
    }

    previous = {
        node: None
        for node in graph
    }

    if start not in graph or destination not in graph:

        return {
            "reachable": False,
            "distance": float("inf"),
            "path": []
        }

    distances[start] = 0

    priority_queue = [(0, start)]

    while priority_queue:

        current_distance, current_node = heapq.heappop(
            priority_queue
        )

        if current_distance > distances[current_node]:
            continue

        if current_node == destination:
            break

        for neighbor, weight in graph[current_node].items():

            if weight < 0:
                raise ValueError(
                    "Dijkstra cannot handle negative edge weights"
                )

            new_distance = current_distance + weight

            if new_distance < distances[neighbor]:

                distances[neighbor] = new_distance

                previous[neighbor] = current_node

                heapq.heappush(
                    priority_queue,
                    (new_distance, neighbor)
                )

    if distances[destination] == float("inf"):

        return {
            "reachable": False,
            "distance": float("inf"),
            "path": []
        }

    path = []

    current = destination

    while current is not None:

        path.append(current)

        current = previous[current]

    path.reverse()

    return {

        "reachable": True,
        "distance": distances[destination],
        "path": path
    }


def calculate_all_routes(
    allocations: list,
    destination_id: str,
    graph: dict
) -> list:

    routes = []

    for allocation in allocations:

        source_id = allocation["warehouse_id"]

        route_result = dijkstra(
            graph,
            source_id,
            destination_id
        )

        routes.append({

            "source_warehouse": source_id,
            "destination_warehouse": destination_id,

            "product_id": allocation["product_id"],
            "quantity": allocation["quantity"],

            "route": route_result["path"],
            "distance_km": route_result["distance"],
            "reachable": route_result["reachable"]
        })

    return routes
from pydantic import BaseModel

from backend.app.services.report_store import REPORTS


class Coordinate(BaseModel):
    latitude: float
    longitude: float

def get_blocked_nodes(graph):
    blocked_nodes = set()

    # Loop through all reports
    for report in REPORTS:
        report_lat = report.latitude
        report_lon = report.longitude

        closest_node = None
        min_distance = float("inf")

        # Loop through all graph nodes
        for node in graph.nodes:
            node_lat = graph.nodes[node]["y"]  # latitude
            node_lon = graph.nodes[node]["x"]  # longitude

            # simple distance formula
            distance = (node_lat - report_lat) ** 2 + (node_lon - report_lon) ** 2

            if distance < min_distance:
                min_distance = distance
                closest_node = node

        # Add closest node to blocked list
        if closest_node is not None:
            blocked_nodes.add(closest_node)

    print("Blocked nodes:", blocked_nodes)
    

    return blocked_nodes




class LocalRouteRequest(BaseModel):
    start: Coordinate
    destination: Coordinate


class LocalRouteResponse(BaseModel):
    coordinates: list[Coordinate]
    node_count: int
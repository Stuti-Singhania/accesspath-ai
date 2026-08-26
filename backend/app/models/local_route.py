from pydantic import BaseModel

from backend.app.services.report_store import REPORTS


class Coordinate(BaseModel):
    latitude: float
    longitude: float


class AccessibilityPreferences(BaseModel):
    avoid_stairs: bool = True
    avoid_steep_slopes: bool = False
    avoid_uneven_surfaces: bool = False


def get_blocked_nodes(graph):
    blocked_nodes = set()

    # Loop through all reports
    for report in REPORTS:
        report_lat = report.latitude
        report_lon = report.longitude

        closest_node = None
        min_distance = float("inf")

        # Find the graph node closest to the reported barrier
        for node in graph.nodes:

            node_lat = graph.nodes[node]["y"]
            node_lon = graph.nodes[node]["x"]

            # Simple coordinate distance
            distance = (
                (node_lat - report_lat) ** 2
                + (node_lon - report_lon) ** 2
            )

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

    preferences: AccessibilityPreferences = (
        AccessibilityPreferences()
    )


class LocalRouteResponse(BaseModel):
    coordinates: list[Coordinate]
    node_count: int
    distance_meters: float
    duration_seconds: float
    accessibility_score: float
import osmnx as ox

from backend.app.routing.astar import shortest_path
from backend.app.routing.graph import graph_service

import networkx as nx

from backend.app.routing.weights import calculate_edge_weight


class AccessibilityRouter:

    def __init__(self):
        self.graph = None

    def load_graph(
        self,
        latitude,
        longitude,
        radius=1000,
    ):
        self.graph = graph_service.load_graph(
            latitude,
            longitude,
            radius,
        )

    def calculate_route(
        self,
        start_lat,
        start_lon,
        end_lat,
        end_lon,
        reports=None,
    ):
        if reports is None:
            reports = []

        start_node = ox.distance.nearest_nodes(
            self.graph,
            start_lon,
            start_lat,
        )

        end_node = ox.distance.nearest_nodes(
            self.graph,
            end_lon,
            end_lat,
        )

        for u, v, key, data in self.graph.edges(
            keys=True,
            data=True,
        ):

            # Get coordinates of node u
            lat = self.graph.nodes[u]["y"]
            lon = self.graph.nodes[u]["x"]

            print("Edge at:", lat, lon)

            # Calculate accessibility-aware weight
            data["weight"] = calculate_edge_weight(
                edge_data=data,
                edge_lat=lat,
                edge_lon=lon,
                reports=[],  # will replace later
            )

        path = shortest_path(
            self.graph,
            start_node,
            end_node,
        )

        coordinates = []

        for node in path:

            coordinates.append(
                {
                    "latitude":
                        self.graph.nodes[node]["y"],

                    "longitude":
                        self.graph.nodes[node]["x"],
                }
            )

        return coordinates


router = AccessibilityRouter()
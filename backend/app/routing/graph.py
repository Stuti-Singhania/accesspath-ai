from pathlib import Path

import osmnx as ox

CACHE_DIR = Path("backend/graph_cache")
CACHE_DIR.mkdir(exist_ok=True)


class GraphService:

    def __init__(self):
        self.cache = {}

    def load_graph(
        self,
        latitude: float,
        longitude: float,
        radius: int = 1000,
    ):
        filename = (
            CACHE_DIR
            / f"{round(latitude, 3)}_{round(longitude, 3)}_{radius}.graphml"
        )

        # Load from disk if available
        if filename.exists():
            print("Loading graph from disk...")
            self.graph = ox.load_graphml(filename)
            return self.graph

        # Otherwise download and cache it
        print("Downloading graph...")

        self.graph = ox.graph_from_point(
            (latitude, longitude),
            dist=radius,
            network_type="walk",
        )

        ox.save_graphml(
            self.graph,
            filename,
        )

        return self.graph


graph_service = GraphService()
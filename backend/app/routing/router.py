import osmnx as ox

from backend.app.routing.astar import shortest_path
from backend.app.routing.graph import graph_service
from backend.app.routing.weights import calculate_edge_weight


class AccessibilityRouter:

    def __init__(self):
        self.graph = None

    # =========================================================
    # LOAD GRAPH
    # =========================================================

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

        return self.graph

    # =========================================================
    # CALCULATE ACCESSIBLE ROUTE
    # =========================================================

    def calculate_route(
        self,
        start_lat,
        start_lon,
        end_lat,
        end_lon,
        reports=None,
        preferences=None,
    ):

        # =====================================================
        # CHECK GRAPH
        # =====================================================

        if self.graph is None:

            raise ValueError(
                "Graph has not been loaded. "
                "Call load_graph() first."
            )

        # =====================================================
        # REPORTS
        # =====================================================

        if reports is None:
            reports = []

        # =====================================================
        # ACCESSIBILITY PREFERENCES
        # =====================================================

        if preferences is None:

            preferences = {
                "avoid_stairs": True,
                "avoid_steep_slopes": False,
                "avoid_uneven_surfaces": False,
            }

        # -----------------------------------------------------
        # Convert Pydantic model to dictionary
        # -----------------------------------------------------

        elif hasattr(preferences, "model_dump"):

            preferences = preferences.model_dump()

        elif hasattr(preferences, "dict"):

            preferences = preferences.dict()

        # -----------------------------------------------------
        # Ensure all preference keys exist
        # -----------------------------------------------------

        preferences = {
            "avoid_stairs": preferences.get(
                "avoid_stairs",
                True,
            ),

            "avoid_steep_slopes": preferences.get(
                "avoid_steep_slopes",
                False,
            ),

            "avoid_uneven_surfaces": preferences.get(
                "avoid_uneven_surfaces",
                False,
            ),
        }

        # =====================================================
        # DEBUG
        # =====================================================

        print(
            "Accessibility preferences:",
            preferences,
        )

        print(
            "Reports considered:",
            len(reports),
        )

        # =====================================================
        # FIND START NODE
        # =====================================================

        start_node = ox.distance.nearest_nodes(
            self.graph,
            start_lon,
            start_lat,
        )

        # =====================================================
        # FIND DESTINATION NODE
        # =====================================================

        end_node = ox.distance.nearest_nodes(
            self.graph,
            end_lon,
            end_lat,
        )

        print(
            "Start node:",
            start_node,
        )

        print(
            "End node:",
            end_node,
        )

        # =====================================================
        # CALCULATE ACCESSIBILITY-AWARE EDGE WEIGHTS
        # =====================================================

        weighted_edges = 0

        for u, v, key, data in self.graph.edges(
            keys=True,
            data=True,
        ):

            # -------------------------------------------------
            # Get coordinates of edge starting node
            # -------------------------------------------------

            edge_lat = self.graph.nodes[u]["y"]

            edge_lon = self.graph.nodes[u]["x"]

            # -------------------------------------------------
            # Calculate accessibility-aware weight
            # -------------------------------------------------

            weight = calculate_edge_weight(
                edge_data=data,
                edge_lat=edge_lat,
                edge_lon=edge_lon,
                reports=reports,
                preferences=preferences,
            )

            # -------------------------------------------------
            # Store calculated weight
            # -------------------------------------------------

            data["weight"] = weight

            weighted_edges += 1

        print(
            "Weighted edges:",
            weighted_edges,
        )

        # =====================================================
        # RUN A*
        # =====================================================

        path = shortest_path(
            self.graph,
            start_node,
            end_node,
        )

        # =====================================================
        # CHECK ROUTE
        # =====================================================

        if not path:

            raise ValueError(
                "No accessible route could be found "
                "between the selected locations."
            )

        # =====================================================
        # CONVERT PATH TO COORDINATES
        # =====================================================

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

        # =====================================================
        # DEBUG
        # =====================================================

        print(
            "Route nodes:",
            len(path),
        )

        print(
            "Route calculated successfully.",
        )

        # =====================================================
        # RETURN
        # =====================================================

        return coordinates


# =============================================================
# GLOBAL ROUTER INSTANCE
# =============================================================

router = AccessibilityRouter()
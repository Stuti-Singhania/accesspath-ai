import heapq

import networkx as nx


def heuristic(graph, node1, node2):
    """
    Straight-line distance heuristic for A*.
    """
    x1 = graph.nodes[node1]["x"]
    y1 = graph.nodes[node1]["y"]

    x2 = graph.nodes[node2]["x"]
    y2 = graph.nodes[node2]["y"]

    return ((x1 - x2) ** 2 + (y1 - y2) ** 2) ** 0.5


def shortest_path(
    graph,
    start_node,
    end_node,
):
    """
    Compute shortest path using A*.
    """

    return nx.astar_path(
        graph,
        start_node,
        end_node,
        heuristic=lambda a, b: heuristic(graph, a, b),
        weight="weight",
    )
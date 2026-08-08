from app.routing.graph import graph_service

graph = graph_service.load_graph(
    latitude=23.2599,
    longitude=77.4126,
    radius=1000,
)

print(graph)

print("Nodes:", len(graph.nodes))

print("Edges:", len(graph.edges))
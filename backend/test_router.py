from backend.app.routing.router import router

graph = router.load_graph(
    latitude=23.2599,
    longitude=77.4126,
)

u, v, key = list(graph.edges(keys=True))[0]

print(graph.edges[u, v, key])
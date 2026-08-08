from backend.app.routing.router import router

router.load_graph(
    latitude=23.2599,
    longitude=77.4126,
)

route = router.calculate_route(
    start_lat=23.2599,
    start_lon=77.4126,
    end_lat=23.2650,
    end_lon=77.4200,
)

print()

print("Route contains")

print(len(route))

print("coordinates")

print()

print(route[:5])
from fastapi import APIRouter

from backend.app.models.local_route import (
    Coordinate,
    LocalRouteRequest,
    LocalRouteResponse,
)
from backend.app.routing.router import router

from backend.app.db import get_db
from backend.app.models.report import Report

api = APIRouter(
    prefix="/api/local-route",
    tags=["Local Routing"],
)


@api.post("", response_model=LocalRouteResponse)
def calculate_local_route(request: LocalRouteRequest):

    db = next(get_db())

    reports = db.query(Report).all()

    router.load_graph(
        latitude=request.start.latitude,
        longitude=request.start.longitude,
        radius=1000,
    )

    path = router.calculate_route(
        start_lat=request.start.latitude,
        start_lon=request.start.longitude,
        end_lat=request.destination.latitude,
        end_lon=request.destination.longitude,
        reports=reports,
    )

    coordinates = [
        Coordinate(
            latitude=point["latitude"],
            longitude=point["longitude"],
        )
        for point in path
    ]

    return LocalRouteResponse(
        coordinates=coordinates,
        node_count=len(coordinates),
    )
from pydantic import BaseModel, Field


class Coordinate(BaseModel):
    latitude: float = Field(ge=-90, le=90)
    longitude: float = Field(ge=-180, le=180)


class RouteRequest(BaseModel):
    start: Coordinate
    destination: Coordinate


class RouteResponse(BaseModel):
    coordinates: list[Coordinate]
    distance_meters: float
    duration_seconds: float
    accessibility_score: int
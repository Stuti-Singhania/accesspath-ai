import os

import httpx
from dotenv import load_dotenv
from fastapi import APIRouter, HTTPException

from backend.app.models.route import (
    Coordinate,
    RouteRequest,
    RouteResponse,
)

from backend.app.services.accessibility import (
    AccessibilityFactors,
    calculate_accessibility_score,
)

load_dotenv()

router = APIRouter(
    prefix="/api/routes",
    tags=["Routes"],
)

ORS_API_KEY = os.getenv("ORS_API_KEY")
print("ORS KEY FOUND:", bool(ORS_API_KEY))

ORS_URL = (
    "https://api.openrouteservice.org/v2/directions/foot-walking/geojson"
)


@router.post("", response_model=RouteResponse)
async def calculate_route(request: RouteRequest) -> RouteResponse:

    if not ORS_API_KEY:
        raise HTTPException(
            status_code=500,
            detail="OpenRouteService API key not found.",
        )

    body = {
        "coordinates": [
            [
                request.start.longitude,
                request.start.latitude,
            ],
            [
                request.destination.longitude,
                request.destination.latitude,
            ],
        ]
    }

    headers = {
        "Authorization": ORS_API_KEY,
        "Content-Type": "application/json",
    }

    try:
        async with httpx.AsyncClient(timeout=20.0) as client:
            response = await client.post(
                ORS_URL,
                json=body,
                headers=headers,
            )

        response.raise_for_status()

    except httpx.HTTPStatusError:

        raise HTTPException(
            status_code=502,
            detail="OpenRouteService rejected the request.",
        )

    except httpx.RequestError:
        raise HTTPException(
            status_code=503,
            detail="Unable to reach OpenRouteService.",
        )

    data = response.json()

    features = data.get("features")

    if not features:
        raise HTTPException(
            status_code=404,
            detail="No walking route found.",
        )

    feature = features[0]

    geometry = feature["geometry"]["coordinates"]

    summary = feature["properties"]["summary"]

    coordinates = [
        Coordinate(
            latitude=lat,
            longitude=lng,
        )
        for lng, lat in geometry
    ]

    # --------------------------------------------------
    # Temporary accessibility calculation
    # These values will later come from:
    # - OpenStreetMap tags
    # - Computer Vision
    # - Crowdsourced reports
    # --------------------------------------------------

    factors = AccessibilityFactors(
        stairs=0,
        steep_segments=1,
        ramps=2,
        uneven_surface=0,
        obstacles=0,
    )

    accessibility_score = calculate_accessibility_score(factors)

    return RouteResponse(
        coordinates=coordinates,
        distance_meters=summary["distance"],
        duration_seconds=summary["duration"],
        accessibility_score=accessibility_score,
    )
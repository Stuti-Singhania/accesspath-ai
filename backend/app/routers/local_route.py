import math

from fastapi import APIRouter

from backend.app.models.local_route import (
    Coordinate,
    LocalRouteRequest,
    LocalRouteResponse,
)

from backend.app.routing.router import router
from backend.app.services.report_store import REPORTS


api = APIRouter(
    prefix="/api/local-route",
    tags=["Local Routing"],
)


# ============================================================
# HAVERSINE DISTANCE
# ============================================================

def haversine_distance(
    lat1: float,
    lon1: float,
    lat2: float,
    lon2: float,
) -> float:
    """
    Calculate distance between two GPS coordinates in meters.
    """

    R = 6371000

    lat1_rad = math.radians(lat1)
    lat2_rad = math.radians(lat2)

    dlat = math.radians(lat2 - lat1)
    dlon = math.radians(lon2 - lon1)

    a = (
        math.sin(dlat / 2) ** 2
        + math.cos(lat1_rad)
        * math.cos(lat2_rad)
        * math.sin(dlon / 2) ** 2
    )

    c = 2 * math.atan2(
        math.sqrt(a),
        math.sqrt(1 - a),
    )

    return R * c


# ============================================================
# REPORT VALUE HELPER
# ============================================================

def get_report_value(report, field, default=None):
    """
    Support both dictionaries and Pydantic/object reports.
    """

    if isinstance(report, dict):
        return report.get(field, default)

    return getattr(report, field, default)


# ============================================================
# ROUTE-SPECIFIC ACCESSIBILITY SCORE
# ============================================================

def calculate_accessibility_score(
    path,
    reports,
    proximity_threshold=20,
):
    """
    Calculate accessibility score using only barriers
    that are actually close to the calculated route.
    """

    score = 100.0

    nearby_reports = []

    # --------------------------------------------------------
    # Check every report against the calculated route
    # --------------------------------------------------------

    for report in reports:

        report_lat = get_report_value(
            report,
            "latitude",
        )

        report_lon = get_report_value(
            report,
            "longitude",
        )

        if report_lat is None or report_lon is None:
            continue

        # Find minimum distance from report to route
        minimum_distance = float("inf")

        for point in path:

            distance = haversine_distance(
                point["latitude"],
                point["longitude"],
                float(report_lat),
                float(report_lon),
            )

            minimum_distance = min(
                minimum_distance,
                distance,
            )

        # ----------------------------------------------------
        # Barrier is close enough to affect route
        # ----------------------------------------------------

        if minimum_distance <= proximity_threshold:

            barrier_type = str(
                get_report_value(
                    report,
                    "barrier_type",
                    "",
                )
            ).lower().strip()

            nearby_reports.append(
                {
                    "type": barrier_type,
                    "distance": round(
                        minimum_distance,
                        2,
                    ),
                }
            )

            # ------------------------------------------------
            # Apply accessibility penalty
            # ------------------------------------------------

            if barrier_type == "stairs":

                score -= 10

            elif barrier_type in {
                "steep_slope",
                "steep slope",
            }:

                score -= 8

            elif barrier_type in {
                "uneven_surface",
                "uneven surface",
            }:

                score -= 5

    # --------------------------------------------------------
    # Keep score between 0 and 100
    # --------------------------------------------------------

    score = max(
        0.0,
        min(100.0, score),
    )

    # --------------------------------------------------------
    # Debug information
    # --------------------------------------------------------

    print(
        "Nearby barriers on route:",
        nearby_reports,
    )

    print(
        "Accessibility score:",
        score,
    )

    return score


# ============================================================
# LOCAL ROUTE API
# ============================================================

@api.post(
    "",
    response_model=LocalRouteResponse,
)
def calculate_local_route(
    request: LocalRouteRequest,
):

    # ========================================================
    # GET CURRENT REPORTS
    # ========================================================

    reports = REPORTS

    print(
        "Number of accessibility reports:",
        len(reports),
    )

    # ========================================================
    # LOAD GRAPH
    # ========================================================

    router.load_graph(
        latitude=request.start.latitude,
        longitude=request.start.longitude,
        radius=1000,
    )

    # ========================================================
    # CALCULATE ACCESSIBILITY-AWARE ROUTE
    # ========================================================

    path = router.calculate_route(
        start_lat=request.start.latitude,
        start_lon=request.start.longitude,
        end_lat=request.destination.latitude,
        end_lon=request.destination.longitude,
        reports=reports,
        preferences=request.preferences,
    )

    # ========================================================
    # CHECK EMPTY ROUTE
    # ========================================================

    if not path:

        raise ValueError(
            "No route could be calculated."
        )

    # ========================================================
    # CONVERT ROUTE TO API COORDINATES
    # ========================================================

    coordinates = [
        Coordinate(
            latitude=point["latitude"],
            longitude=point["longitude"],
        )
        for point in path
    ]

    # ========================================================
    # CALCULATE ROUTE DISTANCE
    # ========================================================

    distance_meters = 0.0

    for i in range(1, len(path)):

        previous = path[i - 1]
        current = path[i]

        distance_meters += haversine_distance(
            previous["latitude"],
            previous["longitude"],
            current["latitude"],
            current["longitude"],
        )

    # ========================================================
    # WALKING DURATION
    # ========================================================

    walking_speed = 1.2

    duration_seconds = (
        distance_meters / walking_speed
        if distance_meters > 0
        else 0
    )

    # ========================================================
    # ROUTE-SPECIFIC ACCESSIBILITY SCORE
    # ========================================================

    accessibility_score = calculate_accessibility_score(
        path=path,
        reports=reports,
        proximity_threshold=20,
    )

    # ========================================================
    # FINAL RESPONSE
    # ========================================================

    return LocalRouteResponse(
        coordinates=coordinates,

        node_count=len(coordinates),

        distance_meters=round(
            distance_meters,
            2,
        ),

        duration_seconds=round(
            duration_seconds,
            2,
        ),

        accessibility_score=round(
            accessibility_score,
            2,
        ),
    )
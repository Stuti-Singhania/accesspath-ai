import math


# ============================================================
# HAVERSINE DISTANCE
# ============================================================

def haversine_distance(
    lat1,
    lon1,
    lat2,
    lon2,
):
    """
    Calculate distance between two GPS coordinates in meters.
    """

    R = 6371000

    phi1 = math.radians(lat1)
    phi2 = math.radians(lat2)

    d_phi = math.radians(lat2 - lat1)
    d_lambda = math.radians(lon2 - lon1)

    a = (
        math.sin(d_phi / 2) ** 2
        + math.cos(phi1)
        * math.cos(phi2)
        * math.sin(d_lambda / 2) ** 2
    )

    return R * 2 * math.atan2(
        math.sqrt(a),
        math.sqrt(1 - a),
    )


# ============================================================
# HELPER: NORMALIZE OSM TAG
# ============================================================

def normalize_tag(value):
    """
    Convert an OSM tag into a list of lowercase strings.

    OSM data can contain either:
        "steps"

    or:
        ["steps", "footway"]
    """

    if value is None:
        return []

    if isinstance(value, list):
        values = value
    else:
        values = [value]

    return [
        str(item).lower().strip()
        for item in values
        if item is not None
    ]


# ============================================================
# HELPER: GET REPORT FIELD
# ============================================================

def get_report_field(
    report,
    field,
    default=None,
):
    """
    Support both dictionaries and Pydantic objects.
    """

    if isinstance(report, dict):

        return report.get(
            field,
            default,
        )

    return getattr(
        report,
        field,
        default,
    )


# ============================================================
# ACCESSIBILITY-AWARE EDGE WEIGHT
# ============================================================

def calculate_edge_weight(
    edge_data,
    edge_lat,
    edge_lon,
    reports,
    preferences=None,
):
    """
    Calculate an accessibility-aware weight for a road edge.

    Higher weight = less desirable route.

    Preferences:
        avoid_stairs
        avoid_steep_slopes
        avoid_uneven_surfaces
    """

    # ========================================================
    # DEFAULT PREFERENCES
    # ========================================================

    if preferences is None:

        preferences = {
            "avoid_stairs": True,
            "avoid_steep_slopes": False,
            "avoid_uneven_surfaces": False,
        }

    # Make sure preferences is a dictionary
    if hasattr(
        preferences,
        "model_dump",
    ):

        preferences = (
            preferences.model_dump()
        )

    elif hasattr(
        preferences,
        "dict",
    ):

        preferences = (
            preferences.dict()
        )

    # ========================================================
    # BASE WEIGHT
    # ========================================================

    weight = float(
        edge_data.get(
            "length",
            1,
        )
    )

    # ========================================================
    # 1. STAIRS
    # ========================================================

    highway_values = normalize_tag(
        edge_data.get(
            "highway"
        )
    )

    is_stairs = (
        "steps" in highway_values
    )

    if (
        is_stairs
        and preferences.get(
            "avoid_stairs",
            True,
        )
    ):

        # Strong penalty
        weight += 5000

        print(
            "Stairs penalty applied:",
            "+5000",
        )

    # ========================================================
    # 2. WHEELCHAIR ACCESSIBILITY
    # ========================================================

    wheelchair_values = normalize_tag(
        edge_data.get(
            "wheelchair"
        )
    )

    if "no" in wheelchair_values:

        weight += 300

    # ========================================================
    # 3. STEEP SLOPES
    # ========================================================

    if preferences.get(
        "avoid_steep_slopes",
        False,
    ):

        grade = edge_data.get(
            "grade",
            0,
        )

        # OSMnx may return a list
        if isinstance(
            grade,
            list,
        ):

            grade_values = []

            for value in grade:

                try:
                    grade_values.append(
                        abs(float(value))
                    )

                except (
                    TypeError,
                    ValueError,
                ):
                    pass

            grade = (
                max(grade_values)
                if grade_values
                else 0
            )

        else:

            try:

                grade = abs(
                    float(grade)
                )

            except (
                TypeError,
                ValueError,
            ):

                grade = 0

        # ----------------------------------------------------
        # Grade > 8% = steep slope
        # ----------------------------------------------------

        if grade > 0.08:

            # Scale penalty with steepness
            slope_penalty = (
                1000 * grade
            )

            weight += slope_penalty

    # ========================================================
    # 4. UNEVEN / ROUGH SURFACES
    # ========================================================

    if preferences.get(
        "avoid_uneven_surfaces",
        False,
    ):

        surface_values = normalize_tag(
            edge_data.get(
                "surface"
            )
        )

        uneven_surfaces = {
            "gravel",
            "dirt",
            "ground",
            "unpaved",
            "sand",
            "mud",
            "cobblestone",
            "sett",
            "pebblestone",
            "grass",
        }

        has_uneven_surface = any(
            surface in uneven_surfaces
            for surface in surface_values
        )

        if has_uneven_surface:

            weight += 1000

    # ========================================================
    # 5. USER BARRIER REPORTS
    # ========================================================

    for report in reports:

        report_lat = get_report_field(
            report,
            "latitude",
        )

        report_lon = get_report_field(
            report,
            "longitude",
        )

        if (
            report_lat is None
            or report_lon is None
        ):
            continue

        # ----------------------------------------------------
        # Distance from edge to report
        # ----------------------------------------------------

        distance = haversine_distance(
            edge_lat,
            edge_lon,
            float(report_lat),
            float(report_lon),
        )

        # ----------------------------------------------------
        # Only nearby reports affect this edge
        # ----------------------------------------------------

        if distance >= 20:
            continue

        # ----------------------------------------------------
        # Identify barrier type
        # ----------------------------------------------------

        barrier_type = str(
            get_report_field(
                report,
                "barrier_type",
                "",
            )
        ).lower().strip()

        # ====================================================
        # STAIRS REPORT
        # ====================================================

        if barrier_type in {
            "stairs",
            "stair",
            "steps",
        }:

            if preferences.get(
                "avoid_stairs",
                True,
            ):

                weight += 2500

        # ====================================================
        # STEEP SLOPE REPORT
        # ====================================================

        elif barrier_type in {
            "steep_slope",
            "steep slope",
            "slope",
            "steep",
        }:

            if preferences.get(
                "avoid_steep_slopes",
                False,
            ):

                weight += 2500

        # ====================================================
        # UNEVEN SURFACE REPORT
        # ====================================================

        elif barrier_type in {
            "uneven_surface",
            "uneven surface",
            "rough_surface",
            "rough surface",
        }:

            if preferences.get(
                "avoid_uneven_surfaces",
                False,
            ):

                weight += 2500

        # ====================================================
        # OTHER BARRIER
        # ====================================================

        else:

            # Unknown barriers still receive a moderate
            # penalty because they may affect accessibility.

            weight += 1000

    # ========================================================
    # RETURN FINAL WEIGHT
    # ========================================================

    return weight
import math


def haversine_distance(lat1, lon1, lat2, lon2):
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


def calculate_edge_weight(
    edge_data,
    edge_lat,
    edge_lon,
    reports,
):
    """
    Compute an accessibility-aware edge weight.
    """

    weight = edge_data.get("length", 1)

    # Penalize stairs
    highway = edge_data.get("highway")

    if highway == "steps":
        weight += 500

    # Penalize inaccessible paths
    wheelchair = edge_data.get("wheelchair")

    if wheelchair == "no":
        weight += 300

    # Penalize rough surfaces
    surface = edge_data.get("surface")

    if surface in {
        "gravel",
        "dirt",
        "ground",
        "unpaved",
    }:
        weight += 150

    # Penalize nearby crowd reports
    for report in reports:

        d = haversine_distance(
            edge_lat,
            edge_lon,
            report.latitude,
            report.longitude,
        )

        if d < 20:
            weight += 250

    return weight
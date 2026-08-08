from dataclasses import dataclass


@dataclass
class AccessibilityFactors:
    stairs: int
    steep_segments: int
    ramps: int
    uneven_surface: int
    obstacles: int


def calculate_accessibility_score(
    factors: AccessibilityFactors,
) -> int:
    """
    Returns an accessibility score from 0–100.
    """

    score = 100

    score -= factors.stairs * 15
    score -= factors.steep_segments * 8
    score += factors.ramps * 6
    score -= factors.uneven_surface * 7
    score -= factors.obstacles * 10

    return max(0, min(score, 100))
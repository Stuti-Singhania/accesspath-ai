from backend.app.services.accessibility import (
    AccessibilityFactors,
    calculate_accessibility_score,
)

example = AccessibilityFactors(
    stairs=1,
    steep_segments=2,
    ramps=3,
    uneven_surface=1,
    obstacles=0,
)

print(calculate_accessibility_score(example))
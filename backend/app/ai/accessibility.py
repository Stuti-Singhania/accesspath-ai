from dataclasses import dataclass


@dataclass
class AccessibilityResult:
    score: int
    summary: str
    issues: list[str]


def analyze_detections(detections):

    score = 100

    issues = []

    labels = [d["label"] for d in detections]

    if "person" in labels:
        score -= 5

    if "bicycle" in labels:
        score -= 8

    if "car" in labels:
        score -= 10

    if "truck" in labels:
        score -= 12

    if "bus" in labels:
        score -= 10

    if "traffic light" in labels:
        issues.append("Road crossing detected.")

    if "bench" in labels:
        issues.append("Street furniture nearby.")

    score = max(0, min(score, 100))

    if score >= 90:
        summary = "Excellent accessibility."

    elif score >= 75:
        summary = "Good accessibility."

    elif score >= 50:
        summary = "Moderate accessibility."

    else:
        summary = "Poor accessibility."

    return AccessibilityResult(
        score=score,
        summary=summary,
        issues=issues,
    )
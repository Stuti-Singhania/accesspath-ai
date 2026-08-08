from backend.app.ai.detector import detect_objects
from backend.app.ai.accessibility import analyze_detections


class AIService:

    def analyze_image(self, image_path: str):

        detections = detect_objects(image_path)

        analysis = analyze_detections(
            detections
        )

        return {

            "detections": detections,

            "accessibility_score":
                analysis.score,

            "summary":
                analysis.summary,

            "issues":
                analysis.issues,
        }


ai_service = AIService()
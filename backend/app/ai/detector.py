from ultralytics import YOLO

# Loads the pretrained YOLOv8 Nano model
model = YOLO("yolov8n.pt")


def detect_objects(image_path: str):
    """
    Run object detection on an image and return
    the detected classes with confidence scores.
    """

    results = model(image_path)

    detections = []

    for result in results:
        for box in result.boxes:

            class_id = int(box.cls[0])

            confidence = float(box.conf[0])

            label = model.names[class_id]

            detections.append(
                {
                    "label": label,
                    "confidence": round(confidence, 3),
                }
            )

    return detections
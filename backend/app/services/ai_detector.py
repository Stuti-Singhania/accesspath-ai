from ultralytics import YOLO

# load model once (global)
model = YOLO("yolov8n.pt")  # lightweight → works on CPU


def detect_barrier(image_path):
    results = model(image_path)

    detections = []

    for r in results:
        for box in r.boxes:
            label = model.names[int(box.cls)]

            # map general labels → barrier types
            if label in ["chair", "bench"]:
                detections.append("obstacle")

            elif label in ["person"]:
                detections.append("crowd")

            elif label in ["car", "truck"]:
                detections.append("vehicle")

            # 🔥 TEMP HACK for demo (important)
            # assume stairs if structure-like objects detected
            elif label in ["wall", "building"]:
                detections.append("stairs")

    return list(set(detections))
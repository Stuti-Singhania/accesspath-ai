from app.ai.detector import detect_objects

image = "backend/uploads/a6d2575a-2896-430d-9574-91734698e96d.jpg"

results = detect_objects(image)

print("\nDetected Objects:\n")

for detection in results:
    print(detection)
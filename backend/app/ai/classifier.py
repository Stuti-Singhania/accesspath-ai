from PIL import Image
from transformers import pipeline

classifier = pipeline(
    "image-classification",
    model="google/vit-base-patch16-224"
)


def classify_image(image_path: str):

    image = Image.open(image_path)

    predictions = classifier(image)

    return predictions[:5]
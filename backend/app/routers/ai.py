from pathlib import Path

from fastapi import APIRouter, HTTPException

from backend.app.ai.service import ai_service

router = APIRouter(
    prefix="/api/ai",
    tags=["AI"],
)


@router.get("/analyze/{filename}")
def analyze(filename: str):

    image_path = Path("backend/uploads") / filename

    if not image_path.exists():
        raise HTTPException(
            status_code=404,
            detail="Image not found.",
        )

    return ai_service.analyze_image(str(image_path))
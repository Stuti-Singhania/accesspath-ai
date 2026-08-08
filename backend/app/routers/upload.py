from pathlib import Path
import shutil
import uuid

from fastapi import APIRouter, File, UploadFile

router = APIRouter(
    prefix="/api/upload",
    tags=["Upload"],
)

UPLOAD_DIR = Path("backend/uploads")
UPLOAD_DIR.mkdir(exist_ok=True)


@router.post("")
async def upload_image(
    image: UploadFile = File(...)
):
    extension = image.filename.split(".")[-1]

    filename = (
        f"{uuid.uuid4()}.{extension}"
    )

    destination = UPLOAD_DIR / filename

    with destination.open("wb") as buffer:
        shutil.copyfileobj(
            image.file,
            buffer,
        )

    return {
        "filename": filename,
        "path": str(destination),
    }
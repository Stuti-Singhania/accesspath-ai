from fastapi import APIRouter

from backend.app.models.report import Report
from backend.app.services.report_store import REPORTS

from fastapi import UploadFile, File
from backend.app.services.ai_detector import detect_barrier

router = APIRouter(
    prefix="/api/reports",
    tags=["Reports"],
)


@router.get("")
def get_reports():
    return REPORTS


@router.post("")
def create_report(report: Report):
    REPORTS.append(report)
    return report

@router.post("/detect")
async def detect_from_image(file: UploadFile = File(...)):
    file_path = f"temp_{file.filename}"

    # save image
    with open(file_path, "wb") as f:
        f.write(await file.read())

    barriers = detect_barrier(file_path)

    created_reports = []

    # 🚀 Auto-create reports
    for barrier in barriers:
        report = Report(
            latitude=23.25,  # ⚠️ TEMP (we fix next)
            longitude=77.41,
            barrier_type=barrier,
            description="Detected by AI"
        )

        REPORTS.append(report)
        created_reports.append(report)

    return {
        "detected_barriers": barriers,
        "created_reports": created_reports
    }
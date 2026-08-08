from backend.app.db import engine
from backend.app.models.base import Base
from backend.app.models.report import Report

Base.metadata.create_all(bind=engine)
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend.app.routers.routes import router as routes_router

from backend.app.routers.reports import router as reports_router

from backend.app.routers.upload import router as upload_router

from backend.app.routers.ai import router as ai_router

from backend.app.routers.local_route import api as local_route_router


app = FastAPI(
    title="AccessPath AI API",
    description="Backend API for accessibility-aware navigation.",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(routes_router)

app.include_router(reports_router)

app.include_router(upload_router)

app.include_router(ai_router)

app.include_router(local_route_router)


@app.get("/")
def root():
    return {
        "message": "AccessPath AI API is running",
        "version": "0.1.0",
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
    }
from fastapi import FastAPI

app = FastAPI(
    title="AccessPath AI API",
    description="Backend API for accessibility-aware navigation.",
    version="0.1.0",
)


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
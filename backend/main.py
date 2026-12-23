from datetime import datetime, timezone

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend.app.database import Base, engine
from backend.app import models
from backend.app.routes import router as campaign_router


Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="AdPilot API",
    description="Advertising Campaign Insights and Integration Platform",
    version="1.0.0"
)

# Allow the React frontend to communicate with the API
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(campaign_router)


@app.get("/")
def home():
    return {
        "message": "Welcome to AdPilot!",
        "application": "Advertising Campaign Insights Platform",
        "status": "running"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "application": "AdPilot API",
        "timestamp": datetime.now(timezone.utc).isoformat()
    }


@app.get("/api/v1")
def api_information():
    return {
        "project": "AdPilot",
        "version": "1.0.0",
        "description": "Campaign analytics and integration API",
        "available_modules": [
            "Campaign Management",
            "Campaign Analytics",
            "Data Integration",
            "Performance Insights",
            "Reporting"
        ]
    }
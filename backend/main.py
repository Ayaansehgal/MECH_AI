"""
Outbreak Sentinel - FastAPI Backend
"""
# Trigger reload
import sys
from pathlib import Path
from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from loguru import logger

sys.path.insert(0, str(Path(__file__).parent))

from config import settings
import models
from database import engine
from auth import router as auth_router, get_current_active_user

from inference import router as inference_router
from explain import router as explain_router
from supply_forecast import router as supply_router
from routes.dashboard import router as dashboard_router

models.Base.metadata.create_all(bind=engine)

logger.remove()
logger.add(
    sys.stderr,
    format="<green>{time:YYYY-MM-DD HH:mm:ss}</green> | <level>{level: <8}</level> | <cyan>{name}</cyan>:<cyan>{function}</cyan>:<cyan>{line}</cyan> - <level>{message}</level>",
    level="INFO"
)

app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description="Outbreak Sentinel: Climate-Driven Disease Outbreak Early Warning System",
    docs_url="/docs",
    redoc_url="/redoc"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)

app.include_router(dashboard_router, tags=["Dashboard"], dependencies=[Depends(get_current_active_user)])
app.include_router(inference_router, tags=["Prediction"])          # <- no auth: open for demo
app.include_router(explain_router, tags=["Explainability"], dependencies=[Depends(get_current_active_user)])
app.include_router(supply_router, tags=["Resource Planning"], dependencies=[Depends(get_current_active_user)])


@app.on_event("startup")
async def startup_event():
    logger.info(f"Starting {settings.APP_NAME} v{settings.APP_VERSION}")
    logger.info(f"Data directory: {settings.DATA_DIR}")
    logger.info(f"Models directory: {settings.MODELS_DIR}")
    logger.info("Database initialized.")

@app.on_event("shutdown")
async def shutdown_event():
    logger.info("Shutting down...")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app",
        host=settings.HOST,
        port=settings.PORT,
        reload=settings.DEBUG
    )

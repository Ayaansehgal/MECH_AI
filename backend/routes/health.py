"""
Health check endpoint
"""
from fastapi import APIRouter
from typing import List
from pathlib import Path
from loguru import logger

from data import HealthResponse
from config import settings

router = APIRouter()


@router.get("/health", response_model=HealthResponse)
async def health_check():
    """
    System health check
    
    - Returns server status
    - Lists available models
    - Lists connected data sources
    """
    # Check for available models
    model_files = list(settings.MODELS_DIR.glob("*.joblib"))
    available_models = [f.stem for f in model_files]
    
    # Check for data sources
    data_files = list(settings.RAW_DATA_DIR.glob("*.csv"))
    data_sources = [f.stem for f in data_files]
    
    # Add OpenDengue datasets if present
    parent_data = settings.BASE_DIR.parent.parent
    opendengue_national = parent_data / "National_extract" / "National_extract_V1_3.csv"
    opendengue_spatial = parent_data / "Spatial_extract" / "Spatial_extract_V1_3.csv"
    
    if opendengue_national.exists():
        data_sources.append("OpenDengue_National")
    if opendengue_spatial.exists():
        data_sources.append("OpenDengue_Spatial")
    
    return HealthResponse(
        status="healthy",
        model_loaded=len(available_models) > 0,
        available_models=available_models,
        data_sources=data_sources if data_sources else ["synthetic"],
        version=settings.APP_VERSION
    )


@router.get("/")
async def root():
    """Root endpoint - API info"""
    return {
        "name": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "description": "Climate-driven early dengue outbreak detection system",
        "endpoints": {
            "train": "POST /train - Train a new prediction model",
            "predict": "POST /predict - Get outbreak risk prediction",
            "explain": "GET /explain - Get model explanation",
            "health": "GET /health - System health check"
        },
        "docs": "/docs"
    }

"""
Predict endpoint for outbreak risk prediction
"""
from fastapi import APIRouter, HTTPException
from pathlib import Path
from typing import Optional, List
from datetime import datetime, timedelta
import numpy as np
import pandas as pd
import joblib
from loguru import logger

from data import (
    PredictionRequest, PredictionResponse, AlertLevel,
    DataPreprocessor, ClimateEnricher, SyntheticDataGenerator
)
from ml import FeatureEngineer, get_model
from config import settings

router = APIRouter()

# Cache for loaded models
model_cache = {}


def get_alert_level(risk_score: float) -> AlertLevel:
    """Convert risk score to alert level"""
    if risk_score < settings.LOW_RISK_THRESHOLD:
        return AlertLevel.LOW
    elif risk_score < settings.MEDIUM_RISK_THRESHOLD:
        return AlertLevel.MEDIUM
    else:
        return AlertLevel.HIGH


def load_model(model_id: Optional[str] = None):
    """Load model from disk or cache"""
    # If no specific model requested, get latest
    if model_id is None:
        model_files = list(settings.MODELS_DIR.glob("*.joblib"))
        if not model_files:
            return None, None
        model_path = max(model_files, key=lambda p: p.stat().st_mtime)
        model_id = model_path.stem
    else:
        model_path = settings.MODELS_DIR / f"{model_id}.joblib"
    
    if not model_path.exists():
        return None, model_id
    
    # Check cache
    if model_id in model_cache:
        return model_cache[model_id], model_id
    
    # Load from disk
    try:
        model_data = joblib.load(model_path)
        model_cache[model_id] = model_data
        return model_data, model_id
    except Exception as e:
        logger.error(f"Failed to load model {model_id}: {e}")
        return None, model_id


@router.post("/predict", response_model=PredictionResponse)
async def predict_outbreak(request: PredictionRequest):
    """
    Predict outbreak risk for a region and time period
    
    - Returns risk score (0-100%)
    - Returns alert level (LOW/MEDIUM/HIGH)
    - Returns weekly predictions for the time range
    """
    try:
        logger.info(f"Prediction request for {request.region}")
        
        # Load model
        model_data, model_id = load_model(request.model_id)
        
        if model_data is None:
            raise HTTPException(
                status_code=404, 
                detail=f"Model not found. Train a model first using POST /train"
            )
        
        model = model_data['model']
        scaler = model_data['scaler']
        feature_names = model_data['feature_names']
        
        # Generate data for prediction period
        # In production, this would fetch real data from database
        generator = SyntheticDataGenerator()
        df = generator.generate(
            regions=[request.region],
            start_date=str(request.date_start),
            end_date=str(request.date_end),
            include_climate=request.include_climate
        )
        
        # Preprocess
        preprocessor = DataPreprocessor()
        df = preprocessor.preprocess(df)
        
        if request.include_climate and 'temp_c' not in df.columns:
            enricher = ClimateEnricher()
            df = enricher.enrich(df)
        
        # Feature engineering
        feature_engineer = FeatureEngineer()
        df = feature_engineer.create_features(df)
        
        # Prepare features
        available_features = [f for f in feature_names if f in df.columns]
        missing_features = [f for f in feature_names if f not in df.columns]
        
        if missing_features:
            # Fill missing with zeros
            for f in missing_features:
                df[f] = 0
        
        # Get feature matrix
        df_clean = df.dropna(subset=feature_names)
        
        if len(df_clean) == 0:
            # Not enough data, return default prediction
            return PredictionResponse(
                region=request.region,
                risk_score=50.0,
                alert_level=AlertLevel.MEDIUM,
                predictions=[],
                model_id=model_id
            )
        
        X = df_clean[feature_names].values
        X_scaled = scaler.transform(X)
        
        # Predict
        probabilities = model.predict_proba(X_scaled)
        if probabilities.ndim > 1:
            probabilities = probabilities[:, 1]
        
        # Calculate overall risk score
        risk_score = float(np.mean(probabilities) * 100)
        alert_level = get_alert_level(risk_score)
        
        # Build predictions list
        predictions = []
        for i, (_, row) in enumerate(df_clean.iterrows()):
            predictions.append({
                'date': str(row['date_start']),
                'risk_score': float(probabilities[i] * 100),
                'alert_level': get_alert_level(probabilities[i] * 100).value,
                'cases_observed': int(row.get('cases', 0))
            })
        
        # Calculate confidence interval
        if len(probabilities) > 1:
            std = np.std(probabilities) * 100
            confidence_interval = {
                'lower': max(0, risk_score - 1.96 * std),
                'upper': min(100, risk_score + 1.96 * std)
            }
        else:
            confidence_interval = None
        
        response = PredictionResponse(
            region=request.region,
            risk_score=risk_score,
            alert_level=alert_level,
            predictions=predictions,
            confidence_interval=confidence_interval,
            model_id=model_id
        )
        
        logger.info(f"Prediction complete: {risk_score:.1f}% risk ({alert_level.value})")
        
        return response
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Prediction failed: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/predict/regions")
async def get_available_regions():
    """Get list of available regions for prediction"""
    # In production, this would query the database
    return {
        "regions": [
            "San Juan, Puerto Rico",
            "Iquitos, Peru",
            "Manila, Philippines",
            "Bangkok, Thailand",
            "Rio de Janeiro, Brazil"
        ]
    }

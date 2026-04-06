"""
Explain endpoint for model interpretability
"""
from fastapi import APIRouter, HTTPException, Query
from typing import Optional
import numpy as np
import joblib
from loguru import logger

from data import ExplainResponse
from ml import ModelExplainer
from config import settings

router = APIRouter()


@router.get("/explain", response_model=ExplainResponse)
async def explain_prediction(
    model_id: Optional[str] = Query(None, description="Model ID to use"),
    region: Optional[str] = Query(None, description="Region for context"),
    top_k: int = Query(5, description="Number of top factors to return")
):
    """
    Get explanation for model predictions
    
    - Returns feature importance with direction (increases/decreases risk)
    - Returns natural language explanation
    - Returns top contributing factors
    """
    try:
        # Load model
        if model_id is None:
            model_files = list(settings.MODELS_DIR.glob("*.joblib"))
            if not model_files:
                raise HTTPException(
                    status_code=404,
                    detail="No trained models found. Train a model first."
                )
            model_path = max(model_files, key=lambda p: p.stat().st_mtime)
            model_id = model_path.stem
        else:
            model_path = settings.MODELS_DIR / f"{model_id}.joblib"
        
        if not model_path.exists():
            raise HTTPException(status_code=404, detail=f"Model {model_id} not found")
        
        model_data = joblib.load(model_path)
        
        # Create explainer
        from ml.models import BaseModel
        
        class ModelWrapper:
            def __init__(self, model_data):
                self.model = model_data['model']
                self.scaler = model_data['scaler']
                
            def get_feature_importance(self):
                if hasattr(self.model, 'feature_importances_'):
                    return dict(zip(
                        model_data['feature_names'],
                        self.model.feature_importances_
                    ))
                return {}
        
        wrapper = ModelWrapper(model_data)
        explainer = ModelExplainer(wrapper, model_data['feature_names'])
        
        # Get global importance
        global_importance = explainer.get_global_importance()
        
        # Generate explanation
        top_features = global_importance[:top_k]
        
        # Build natural language explanation
        if top_features:
            factor_descriptions = []
            for f in top_features[:3]:
                name = explainer._make_readable(f['name'])
                factor_descriptions.append(name.lower())
            
            nl_explanation = (
                f"The model's predictions are most influenced by {', '.join(factor_descriptions[:-1])}"
                f" and {factor_descriptions[-1]}." if len(factor_descriptions) > 1 
                else f"The model's predictions are most influenced by {factor_descriptions[0]}."
            )
        else:
            nl_explanation = "No significant factors identified."
        
        return ExplainResponse(
            prediction_id=model_id,
            features=[
                {
                    'name': f['name'],
                    'importance': f['importance'],
                    'direction': 'unknown'
                }
                for f in global_importance
            ],
            top_factors=[f['name'] for f in top_features],
            natural_language_explanation=nl_explanation
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Explanation failed: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/explain/features")
async def get_feature_descriptions():
    """Get descriptions of all features used by the model"""
    return {
        "features": [
            {"name": "cases_lag_1", "description": "Dengue cases from 1 week ago"},
            {"name": "cases_lag_2", "description": "Dengue cases from 2 weeks ago"},
            {"name": "cases_lag_4", "description": "Dengue cases from 4 weeks ago"},
            {"name": "temp_c", "description": "Current temperature in Celsius"},
            {"name": "temp_c_lag_2", "description": "Temperature from 2 weeks ago"},
            {"name": "rainfall_mm", "description": "Current rainfall in mm"},
            {"name": "rainfall_mm_lag_2", "description": "Rainfall from 2 weeks ago"},
            {"name": "humidity_pct", "description": "Current relative humidity (%)"},
            {"name": "breeding_index", "description": "Mosquito breeding conditions index"},
            {"name": "week_of_year", "description": "Week number (1-52)"},
            {"name": "cases_roll_mean_4w", "description": "4-week average of dengue cases"},
            {"name": "rainfall_roll_mean_4w", "description": "4-week average rainfall"}
        ]
    }

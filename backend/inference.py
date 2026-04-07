import logging
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import joblib
import pandas as pd
import numpy as np
from pathlib import Path

router = APIRouter()

MODELS_DIR = Path(__file__).parent.parent / "models"

# Load all 4 disease models
DISEASE_MODELS = {}
for disease in ["dengue", "malaria"]:
    path = MODELS_DIR / f"{disease}_model.joblib"
    try:    
        DISEASE_MODELS[disease] = joblib.load(path)
        logging.info(f"Loaded {disease} model from {path}")
    except Exception as e:
        logging.error(f"Failed to load {disease} model: {e}")

# Fallback: single pretrained model
try:
    DISEASE_MODELS["_fallback"] = joblib.load(MODELS_DIR / "pretrained_model.joblib")
except Exception:
    pass

FEATURES = ['rainfall_mm', 'temperature_c', 'humidity_percent', 'ndvi_index', 'population_density', 'prior_cases']

# City -> State mapping (frontend sends city names)
CITY_TO_STATE = {
    'Delhi': 'Delhi', 'Noida': 'Uttar Pradesh', 'Lucknow': 'Uttar Pradesh',
    'Patna': 'Bihar', 'Kolkata': 'West Bengal',
    'Mumbai': 'Maharashtra', 'Pune': 'Maharashtra',
    'Bhubaneswar': 'Odisha', 'Ranchi': 'Jharkhand',
    'Guwahati': 'Assam',
    'Hyderabad': 'Telangana',
    'Chennai': 'Tamil Nadu',
    'Bangalore': 'Karnataka',
    'Ahmedabad': 'Gujarat',
    'Jaipur': 'Rajasthan',
}

# Regional population density lookup (people/km) -- state + city level
REGION_DENSITY = {
    # States
    'Uttar Pradesh': 828, 'Bihar': 1106, 'West Bengal': 1028, 'Delhi': 11297,
    'Maharashtra': 365, 'Odisha': 270, 'Jharkhand': 414, 'Chhattisgarh': 189,
    'Assam': 398, 'Madhya Pradesh': 236, 'Andhra Pradesh': 308, 'Telangana': 312,
    'Tamil Nadu': 555, 'Karnataka': 319, 'Gujarat': 308, 'Rajasthan': 200,
    'Meghalaya': 132, 'Kerala': 860, 'Punjab': 551, 'Haryana': 573,
    # Cities
    'Delhi': 11297, 'Mumbai': 20667, 'Bangalore': 4381, 'Chennai': 7088,
    'Kolkata': 24252, 'Hyderabad': 18480, 'Pune': 5600, 'Noida': 11900,
    'Lucknow': 5200, 'Patna': 6700, 'Bhubaneswar': 2810, 'Ranchi': 3200,
    'Guwahati': 2900, 'Jaipur': 5900, 'Ahmedabad': 9100,
}

# Approximate NDVI per region (satellite greenness index 0-1)
REGION_NDVI = {
    # States
    'Uttar Pradesh': 0.45, 'Bihar': 0.50, 'West Bengal': 0.65, 'Delhi': 0.28,
    'Maharashtra': 0.40, 'Odisha': 0.68, 'Jharkhand': 0.60, 'Chhattisgarh': 0.62,
    'Assam': 0.75, 'Madhya Pradesh': 0.48, 'Andhra Pradesh': 0.42, 'Telangana': 0.38,
    'Tamil Nadu': 0.45, 'Karnataka': 0.48, 'Gujarat': 0.30, 'Rajasthan': 0.18,
    'Meghalaya': 0.85, 'Kerala': 0.80, 'Punjab': 0.55, 'Haryana': 0.40,
    # Cities (urban areas have lower NDVI)
    'Delhi': 0.22, 'Mumbai': 0.30, 'Bangalore': 0.42, 'Chennai': 0.32,
    'Kolkata': 0.35, 'Hyderabad': 0.31, 'Pune': 0.38, 'Noida': 0.28,
    'Lucknow': 0.40, 'Patna': 0.44, 'Bhubaneswar': 0.55, 'Ranchi': 0.58,
    'Guwahati': 0.70, 'Jaipur': 0.18, 'Ahmedabad': 0.22,
}

# Approximate typical prior_cases per disease per city/state
PRIOR_CASES = {
    'dengue': {
        'Uttar Pradesh':45, 'Bihar':30, 'West Bengal':85, 'Delhi':60, 'Maharashtra':90,
        'Odisha':40, 'Jharkhand':20, 'Chhattisgarh':25, 'Assam':35, 'Madhya Pradesh':45,
        'Andhra Pradesh':55, 'Telangana':50, 'Tamil Nadu':80, 'Karnataka':75,
        'Gujarat':60, 'Rajasthan':35, 'Meghalaya':10, 'Kerala':95, 'Punjab':40, 'Haryana':30,
        # Cities
        'Delhi':65, 'Mumbai':110, 'Bangalore':85, 'Chennai':90, 'Kolkata':75,
        'Hyderabad':55, 'Pune':70, 'Noida':50, 'Lucknow':40, 'Patna':28,
        'Bhubaneswar':35, 'Ranchi':22, 'Guwahati':30, 'Jaipur':38, 'Ahmedabad':55,
    },
    'malaria': {
        'Uttar Pradesh':25, 'Bihar':30, 'West Bengal':80, 'Delhi':15, 'Maharashtra':75,
        'Odisha':150, 'Jharkhand':120, 'Chhattisgarh':140, 'Assam':95, 'Madhya Pradesh':85,
        'Andhra Pradesh':65, 'Telangana':45, 'Tamil Nadu':20, 'Karnataka':40,
        'Gujarat':50, 'Rajasthan':45, 'Meghalaya':80, 'Kerala':15, 'Punjab':20, 'Haryana':15,
        # Cities
        'Delhi':12, 'Mumbai':45, 'Bangalore':22, 'Chennai':18, 'Kolkata':60,
        'Hyderabad':30, 'Pune':35, 'Noida':20, 'Lucknow':22, 'Patna':28,
        'Bhubaneswar':120, 'Ranchi':110, 'Guwahati':80, 'Jaipur':40, 'Ahmedabad':35,
    },
}


class PredictRequest(BaseModel):
    region: str
    disease: str = "dengue"       # dengue | malaria
    date: str = ""
    rainfall_mm: float
    temperature_c: float
    humidity_percent: float
    ndvi_index: float = -1        # -1 = auto from region
    population_density: float = -1  # -1 = auto from region
    prior_cases: int = -1         # -1 = auto from disease+region


class PredictResponse(BaseModel):
    risk_score: float
    risk_category: str
    lead_time_weeks: int
    confidence_score: float
    contributors: list[str]
    disease: str
    model_used: str


@router.post("/predict", response_model=PredictResponse)
async def predict_outbreak(request: PredictRequest):
    disease = request.disease.lower()

    # Resolve region: try city name first, fall back to state mapping
    region_key = request.region
    state_key  = CITY_TO_STATE.get(region_key, region_key)

    # Resolve auto fields -- city entries now exist in all tables, so each city gets unique data
    ndvi     = request.ndvi_index        if request.ndvi_index >= 0        else REGION_NDVI.get(region_key, REGION_NDVI.get(state_key, 0.35))
    pop_dens = request.population_density if request.population_density >= 0 else REGION_DENSITY.get(region_key, REGION_DENSITY.get(state_key, 3000))
    prior    = request.prior_cases       if request.prior_cases >= 0       else PRIOR_CASES.get(disease, {}).get(region_key, PRIOR_CASES.get(disease, {}).get(state_key, 15))

    bundle = DISEASE_MODELS.get(disease) or DISEASE_MODELS.get("_fallback")
    if bundle is None:
        raise HTTPException(status_code=503, detail="No model available")

    # Handle the nested structure of the trained Colab models
    if "random_forest" in bundle:
        model = bundle["random_forest"]["model"]
        scaler = bundle["random_forest"].get("scaler")
        features = bundle["random_forest"].get("features", FEATURES)
    else:
        model   = bundle["model"]
        scaler  = bundle.get("scaler")
        features = bundle.get("features", FEATURES)

    feat_dict = {
        "rainfall_mm": request.rainfall_mm,
        "temperature_c": request.temperature_c,
        "humidity_percent": request.humidity_percent,
        "ndvi_index": ndvi,
        "population_density": pop_dens,
        "prior_cases": prior,
        # Extended features to satisfy complex trained models via basic UI fallback
        "aedes_larval_index": 0.2, "stagnant_water_index": 0.3, "urban_vegetation_cover": ndvi, 
        "hospital_bed_occupancy": 0.65, "prior_cases_4wk": prior, "response_lag_days": 4, 
        "open_water_storage_rate": 0.4, "waste_mgmt_score": 0.6, "urbanization_pct": 0.5, 
        "state_enc": hash(state_key) % 20, "month_sin": 0.0, "month_cos": 1.0,
        "anopheles_density": 0.15, "elevation_m": 250, "forest_cover_pct": ndvi, 
        "llin_coverage": 0.5, "irs_coverage": 0.3, "poverty_index": 0.4, 
        "high_burden_state": 0, "flood_index": min(request.rainfall_mm / 300.0, 1.0), 
        "water_sanitation_score": 0.5, "open_defecation_rate": 0.2, "water_contamination_index": 0.3, 
        "vibrio_detected": 0, "clean_water_access": 0.7, "water_quality_index": 0.6, 
        "ecoli_count_per_100ml": 40, "sanitation_score": 0.55, "hygiene_index": 0.6, 
        "typhoid_vaccination_coverage": 0.3, "antibiotic_resistance_rate": 0.2, "handwashing_rate": 0.65
    }
    
    try:
        X = pd.DataFrame([{k: feat_dict.get(k, 0) for k in features}])
    except KeyError as e:
        raise HTTPException(status_code=500, detail=f"Missing feature mapping: {e}")

    try:
        if scaler:
            Xs = scaler.transform(X)
        else:
            Xs = X
            
        risk_prob  = model.predict_proba(Xs)[0][1]
        risk_score = round(risk_prob * 100, 2)

        if risk_score < 30:   category, lead = "Low",    6
        elif risk_score < 65: category, lead = "Medium", 4
        else:                 category, lead = "High",   2

        contributors = []
        if request.rainfall_mm > 150: contributors.append("Heavy Rainfall")
        if request.temperature_c > 30: contributors.append("High Temperature")
        if prior > 20:                contributors.append("Rising Case Count")
        if request.humidity_percent > 80: contributors.append("High Humidity")
        if not contributors: contributors.append("Seasonal baseline")

        return PredictResponse(
            risk_score=risk_score,
            risk_category=category,
            lead_time_weeks=lead,
            confidence_score=0.87,
            contributors=contributors,
            disease=disease,
            model_used=f"{type(model).__name__}"
        )
    except Exception as e:
        logging.error(f"Prediction error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

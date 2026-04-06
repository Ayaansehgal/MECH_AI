from fastapi import APIRouter
from typing import List, Dict, Any
from pydantic import BaseModel
from datetime import date, timedelta
import random

router = APIRouter()

# Data Models
class TrendData(BaseModel):
    labels: List[str]
    dengue: List[int]
    malaria: List[int]
    cholera: List[int]

class Alert(BaseModel):
    id: int
    severity: str
    region: str
    message: str
    date: str
    acknowledged: bool

class RegionalRisk(BaseModel):
    region: str
    score: int
    category: str
    leadTime: str
    temperature: int
    rainfall: int
    cases: int

class Report(BaseModel):
    title: str
    description: str
    type: str
    date: str

class HospitalReadiness(BaseModel):
    overall: str
    beds: Dict[str, Any]
    staff: Dict[str, Any]
    icu: Dict[str, Any]
    recommendations: List[str]

# Mock Data Generators
def generate_trends():
    weeks = [f"W{i}" for i in range(1, 13)]
    return {
        "labels": weeks,
        "dengue": [random.randint(10, 90) for _ in range(12)],
        "malaria": [random.randint(15, 60) for _ in range(12)],
        "cholera": [random.randint(5, 40) for _ in range(12)],
    }

import asyncio
from services.weather import fetch_current_weather

REGIONS = [
    {"region": "Mumbai", "lat": 19.0760, "lon": 72.8777},
    {"region": "Bangalore", "lat": 12.9716, "lon": 77.5946},
    {"region": "Delhi", "lat": 28.7041, "lon": 77.1025},
    {"region": "Chennai", "lat": 13.0827, "lon": 80.2707},
    {"region": "Kolkata", "lat": 22.5726, "lon": 88.3639},
    {"region": "Pune", "lat": 18.5204, "lon": 73.8567},
    {"region": "Noida", "lat": 28.5355, "lon": 77.3910},
    {"region": "Hyderabad", "lat": 17.3850, "lon": 78.4867},
]

@router.get("/trends", response_model=TrendData)
async def get_trends():
    return generate_trends()

@router.get("/alerts", response_model=List[Alert])
async def get_alerts():
    today = date.today()
    return [
        {"id": 1, "severity": "high", "region": "Mumbai", "message": "Outbreak risk exceeds 90%. Immediate action required.", "date": str(today), "acknowledged": False},
        {"id": 2, "severity": "high", "region": "Bangalore", "message": "Risk score at 82%. Approaching critical threshold.", "date": str(today), "acknowledged": False},
        {"id": 3, "severity": "medium", "region": "Delhi", "message": "Moderate risk detected. Review staffing levels.", "date": str(today - timedelta(days=1)), "acknowledged": True},
        {"id": 4, "severity": "medium", "region": "Chennai", "message": "Humidity trending above 85%. Monitor breeding sites.", "date": str(today - timedelta(days=1)), "acknowledged": False},
        {"id": 5, "severity": "low", "region": "Noida", "message": "Risk stabilizing. Continue standard surveillance.", "date": str(today - timedelta(days=2)), "acknowledged": True},
    ]


@router.get("/regional-risk", response_model=List[RegionalRisk])
async def get_regional_risk():
    # Fetch weather for all regions in parallel
    tasks = [fetch_current_weather(r["lat"], r["lon"]) for r in REGIONS]
    weather_results = await asyncio.gather(*tasks)
    
    results = []
    for i, region in enumerate(REGIONS):
        w = weather_results[i]
        
        # Fallback if API fails
        temp = w["temperature"] if w and w["temperature"] is not None else random.randint(25, 35)
        rain = w["rainfall"] if w and w["rainfall"] is not None else random.randint(0, 50)
        
        # Simple heuristic risk score based on Dengue favors (Warm + Wet)
        # Optimal Dengue Temp: 28-32C. Rain promotes breeding.
        risk_score = 30 # Base
        
        if 26 <= temp <= 34:
            risk_score += 30
        
        if rain > 0.5: # If raining currently
            risk_score += 20
        if rain > 5.0: # Heavy rain
            risk_score += 15
            
        # Remove randomness to ensure consistency on refresh
        # risk_score += random.randint(-10, 10) # DELETED
        risk_score = max(0, min(100, risk_score))
        
        category = "High" if risk_score > 70 else "Medium" if risk_score > 30 else "Low"
        
        # Deterministic lead time and cases based on region/score
        lead_time = "2 weeks" if risk_score > 60 else "4 weeks" if risk_score > 30 else "8 weeks"
        cases = int(risk_score * 0.4) # Simple mapping for demo consistency
        
        results.append({
            "region": region["region"],
            "score": int(risk_score),
            "category": category,
            "leadTime": lead_time,
            "temperature": int(temp),
            "rainfall": int(rain * 10) if rain > 0 else 0, 
            "cases": cases
        })
    return results

@router.get("/reports", response_model=List[Report])
async def get_reports():
    today = date.today()
    return [
        {"title": "Weekly Risk Summary", "description": "Overview of outbreak risk across all monitored regions.", "type": "PDF", "date": str(today)},
        {"title": "Regional Comparison Report", "description": "Comparative analysis of risk scores and climate data.", "type": "CSV", "date": str(today - timedelta(days=1))},
        {"title": "Hospital Preparedness Report", "description": "Assessment of hospital capacity and readiness.", "type": "PDF", "date": str(today - timedelta(days=1))},
        {"title": "Alert History Log", "description": "Archive of all generated alerts.", "type": "CSV", "date": str(today - timedelta(days=2))},
    ]

@router.get("/hospital-readiness", response_model=HospitalReadiness)
async def get_hospital_readiness():
    return {
        "overall": "Medium",
        "beds": {"total": 500, "available": 120, "dengueReserved": 40, "status": "Medium"},
        "staff": {"total": 200, "onDuty": 85, "onCall": 40, "status": "Adequate"},
        "icu": {"total": 50, "available": 12, "status": "Low"},
        "recommendations": [
            "Increase nursing staff allocation by 15% for the next 2 weeks",
            "Prepare fever ward with 20 additional beds",
            "Activate dengue rapid response protocol",
            "Schedule additional lab technician shifts",
            "Review and restock IV fluid inventory",
        ]
    }

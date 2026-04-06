
from fastapi import APIRouter
from pydantic import BaseModel

router = APIRouter()

class ExplainRequest(BaseModel):
    region: str
    risk_score: float
    rainfall_mm: float
    temperature_c: float
    prior_cases: int

class ExplainResponse(BaseModel):
    explanation: str
    key_drivers: list[str]

@router.post("/explain", response_model=ExplainResponse)
async def explain_risk(request: ExplainRequest):
    """
    Returns a human-readable explanation of the risk score.
    Refrains from using ML jargon like 'feature importance' or 'SHAP values'.
    """
    
    explanation_parts = []
    drivers = []

    # Simple rule-based natural language generation
    if request.risk_score > 70:
        intro = f"The risk for {request.region} is currently HIGH."
    elif request.risk_score > 30:
        intro = f"The risk for {request.region} is MODERATE."
    else:
        intro = f"The risk for {request.region} is LOW."

    explanation_parts.append(intro)

    if request.rainfall_mm > 150:
        explanation_parts.append("Recent heavy rainfall has created favorable breeding conditions for mosquitoes.")
        drivers.append("Rainfall > 150mm")
    
    if request.temperature_c > 29:
        explanation_parts.append("Elevated temperatures are accelerating the mosquito breeding cycle.")
        drivers.append("Temperature > 29°C")
        
    if request.prior_cases > 20:
        explanation_parts.append("There is a noticeable upward trend in reported dengue cases in the vicinity.")
        drivers.append("Rising prior cases")

    if not drivers:
        explanation_parts.append("Climate conditions are currently within normal ranges.")
        drivers.append("Normal conditions")

    full_text = " ".join(explanation_parts)

    return ExplainResponse(
        explanation=full_text,
        key_drivers=drivers
    )

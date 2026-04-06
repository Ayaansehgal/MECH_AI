
from fastapi import APIRouter, Query
from pydantic import BaseModel

router = APIRouter()

class ResourceNeeds(BaseModel):
    beds_needed: int
    iv_fluids_units: int
    test_kits: int
    staff_alert_level: str
    recommendation: str

@router.get("/supply-forecast", response_model=ResourceNeeds)
async def forecast_supplies(
    risk_category: str = Query(..., description="Low, Medium, or High"),
    hospital_capacity: int = Query(100, description="Total bed capacity")
):
    """
    Maps the risk category to estimated resource needs for hospital planning.
    """
    
    risk_category = risk_category.lower()
    
    if risk_category == "high":
        # Expect surge
        beds = int(hospital_capacity * 0.20) # Need 20% dedicated
        fluids = beds * 5 # 5 units per patient
        kits = beds * 3 # 3 kits per patient (initial + confirm + monitoring)
        staff = "MAXIMUM READINESS - Cancel leave"
        rec = "Activate surge capacity plan immediately. Order emergency stock of IV fluids."
    
    elif risk_category == "medium":
        beds = int(hospital_capacity * 0.10)
        fluids = beds * 3
        kits = beds * 2
        staff = "ELEVATED - On-call standby"
        rec = "Review inventory levels and prepare a portion of wards for potential influx."
        
    else: # Low
        beds = int(hospital_capacity * 0.02)
        fluids = beds * 2
        kits = beds * 1
        staff = "NORMAL"
        rec = "Maintain standard surveillance. No immediate action required."

    return ResourceNeeds(
        beds_needed=beds,
        iv_fluids_units=fluids,
        test_kits=kits,
        staff_alert_level=staff,
        recommendation=rec
    )

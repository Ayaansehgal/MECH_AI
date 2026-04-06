"""
Data schema definitions and column mappings for dengue datasets
"""
from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import date
from enum import Enum


class AlertLevel(str, Enum):
    """Risk alert levels"""
    LOW = "LOW"
    MEDIUM = "MEDIUM"
    HIGH = "HIGH"


class TemporalResolution(str, Enum):
    """Temporal resolution of data"""
    DAILY = "daily"
    WEEKLY = "weekly"
    MONTHLY = "monthly"
    YEARLY = "yearly"


class DatasetType(str, Enum):
    """Supported dataset types"""
    OPENDENGUE = "opendengue"
    DENGAI = "dengai"
    CUSTOM = "custom"


# Standard normalized column names
NORMALIZED_COLUMNS = {
    "region": "region",
    "region_level_0": "country",
    "region_level_1": "state",
    "region_level_2": "district",
    "date": "date",
    "date_start": "date_start",
    "date_end": "date_end",
    "cases": "cases",
    "temperature": "temp_c",
    "temperature_min": "temp_min_c",
    "temperature_max": "temp_max_c",
    "rainfall": "rainfall_mm",
    "humidity": "humidity_pct",
    "precipitation": "precipitation_mm",
}


# Column mappings for different dataset formats
COLUMN_MAPPINGS = {
    DatasetType.OPENDENGUE: {
        "adm_0_name": "country",
        "adm_1_name": "state",
        "adm_2_name": "district",
        "full_name": "region",
        "calendar_start_date": "date_start",
        "calendar_end_date": "date_end",
        "dengue_total": "cases",
        "T_res": "temporal_resolution",
        "S_res": "spatial_resolution",
    },
    DatasetType.DENGAI: {
        "city": "region",
        "year": "year",
        "weekofyear": "week",
        "week_start_date": "date_start",
        "total_cases": "cases",
        "reanalysis_avg_temp_k": "temp_k",
        "reanalysis_dew_point_temp_k": "dew_point_k",
        "reanalysis_max_air_temp_k": "temp_max_k",
        "reanalysis_min_air_temp_k": "temp_min_k",
        "reanalysis_precip_amt_kg_per_m2": "precipitation_mm",
        "reanalysis_relative_humidity_percent": "humidity_pct",
        "station_avg_temp_c": "temp_c",
        "station_max_temp_c": "temp_max_c",
        "station_min_temp_c": "temp_min_c",
        "station_precip_mm": "rainfall_mm",
    },
}


class NormalizedRecord(BaseModel):
    """Normalized data record schema"""
    region: str
    country: Optional[str] = None
    state: Optional[str] = None
    district: Optional[str] = None
    date_start: date
    date_end: Optional[date] = None
    cases: int = 0
    temp_c: Optional[float] = None
    temp_min_c: Optional[float] = None
    temp_max_c: Optional[float] = None
    rainfall_mm: Optional[float] = None
    humidity_pct: Optional[float] = None
    temporal_resolution: TemporalResolution = TemporalResolution.WEEKLY


class TrainingData(BaseModel):
    """Schema for ML training data"""
    features: List[Dict[str, Any]]
    labels: List[int]
    feature_names: List[str]
    metadata: Dict[str, Any]


# Request/Response schemas for API
class PredictionRequest(BaseModel):
    """Request schema for prediction endpoint"""
    region: str
    date_start: date
    date_end: date
    model_id: Optional[str] = None
    include_climate: bool = True


class PredictionResponse(BaseModel):
    """Response schema for prediction endpoint"""
    region: str
    risk_score: float = Field(ge=0, le=100)
    alert_level: AlertLevel
    predictions: List[Dict[str, Any]]
    confidence_interval: Optional[Dict[str, float]] = None
    model_id: str


class TrainRequest(BaseModel):
    """Request schema for training endpoint"""
    datasets: List[str] = Field(default=["opendengue"])
    model_type: str = Field(default="xgboost", pattern="^(xgboost|rf|lstm)$")
    prediction_horizon: int = Field(default=4, ge=1, le=12)
    outbreak_threshold_percentile: float = Field(default=75.0, ge=50, le=99)


class TrainResponse(BaseModel):
    """Response schema for training endpoint"""
    model_id: str
    model_type: str
    metrics: Dict[str, float]
    feature_importance: List[Dict[str, Any]]
    training_samples: int
    training_time_seconds: float


class ExplainResponse(BaseModel):
    """Response schema for explanation endpoint"""
    prediction_id: str
    features: List[Dict[str, Any]]
    top_factors: List[str]
    natural_language_explanation: str


class HealthResponse(BaseModel):
    """Response schema for health endpoint"""
    status: str
    model_loaded: bool
    available_models: List[str]
    data_sources: List[str]
    version: str


class DatasetMetadata(BaseModel):
    """Metadata for ingested datasets"""
    source: str
    dataset_type: DatasetType
    date_range: Dict[str, str]
    regions: List[str]
    total_records: int
    features_available: List[str]
    temporal_resolution: TemporalResolution


def infer_dataset_type(columns: List[str]) -> DatasetType:
    """Infer dataset type from column names"""
    columns_lower = [c.lower() for c in columns]
    
    # Check for OpenDengue signature columns
    opendengue_markers = ["adm_0_name", "adm_1_name", "dengue_total"]
    if all(m in columns_lower for m in opendengue_markers):
        return DatasetType.OPENDENGUE
    
    # Check for DengAI signature columns
    dengai_markers = ["city", "weekofyear", "total_cases"]
    if all(m in columns_lower for m in dengai_markers):
        return DatasetType.DENGAI
    
    return DatasetType.CUSTOM


def get_column_mapping(dataset_type: DatasetType) -> Dict[str, str]:
    """Get column mapping for a dataset type"""
    return COLUMN_MAPPINGS.get(dataset_type, {})

from fastapi import APIRouter
from services.predictive_engine import predictive_engine
from pydantic import BaseModel
from typing import Dict, Any

router = APIRouter()

class PredictionRequest(BaseModel):
    current_risk: float
    telemetry: Dict[str, Any]
    history: str

@router.post("/predict")
async def get_prediction(data: PredictionRequest):
    return predictive_engine.predict_future_threats(data.current_risk, data.telemetry, data.history)

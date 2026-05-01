from fastapi import APIRouter
from pydantic import BaseModel
from services.sos_engine import sos_engine
from typing import Dict, Any

router = APIRouter()

class SOSRequest(BaseModel):
    user_data: Dict[str, Any]
    current_location: Dict[str, float]
    risk_snapshot: float

@router.post("/trigger")
async def trigger_sos(data: SOSRequest):
    packet = sos_engine.trigger_sos(data.user_data, data.current_location, data.risk_snapshot)
    return {"status": "success", "packet": packet}

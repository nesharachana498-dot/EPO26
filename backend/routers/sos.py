from fastapi import APIRouter
from pydantic import BaseModel
from services.sos_engine import sos_engine
from services.audio_engine import audio_engine
from typing import Dict, Any

router = APIRouter()

class SOSRequest(BaseModel):
    user_data: Dict[str, Any]
    current_location: Dict[str, float]
    risk_snapshot: float

@router.post("/trigger")
async def trigger_sos(data: SOSRequest):
    success = sos_engine.send_whatsapp_sos(
        data.user_data["name"],
        data.current_location["lat"],
        data.current_location["lng"],
        data.risk_snapshot
    )
    
    if success:
        audio_engine.speak("Emergency protocol initiated. WhatsApp alert broadcasted. Sentinel drones are being dispatched to your location.")
    
    return {"status": "SUCCESS" if success else "FAILED"}

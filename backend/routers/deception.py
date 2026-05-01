from fastapi import APIRouter
from models.schemas import DeceptionRequest
from services.deception_engine import deception_engine

router = APIRouter()

@router.post("/generate")
async def generate_audio(data: DeceptionRequest):
    text = deception_engine.generate_script(data.threat_level, data.location_context, data.user_profile)
    deception_engine.speak(text)
    return {"text": text}

from fastapi import APIRouter
from models.schemas import RiskInput, ToneInput
from services.risk_engine import risk_engine
from services.tone_analyser import tone_analyzer
from services.ml_engine import ml_engine
from services.audio_engine import audio_engine

from fastapi import APIRouter
from models.schemas import RiskInput, ToneInput
from services.risk_engine import risk_engine
from services.tone_analyser import tone_analyzer
from services.ml_engine import ml_engine
from services.audio_engine import audio_engine

router = APIRouter()

@router.post("/evaluate")
async def evaluate_risk(data: RiskInput):
    # Pass Lat/Lng from telemetry for Big Data analysis
    # RiskInput usually comes from the React telemetry state
    result = risk_engine.evaluate_risk(
        data.time_of_day, 
        data.location_type, 
        data.speed, 
        data.heart_rate, 
        data.audio_db,
        lat=data.lat if hasattr(data, 'lat') else 12.9716,
        lng=data.lng if hasattr(data, 'lng') else 77.5946
    )
    
    if result.get("status") == "Critical":
        audio_engine.speak("Warning. Critical threat vector detected. Please move to a safe zone.")
    
    return result

@router.post("/tone")
async def analyze_tone(data: ToneInput):
    # ML Engine analysis of voice distress patterns
    result = ml_engine.analyze_voice(data.audio_pitch, 200 if data.audio_pitch > 150 else 50, data.speech_rate)
    
    if result.get("status") == "CRITICAL_DISTRESS":
        audio_engine.speak("Distress detected in voice patterns. Monitoring for escalation.")
    
    return {
        "score": result["confidence"] * 100,
        "status": result["status"],
        "reasoning": result["reasoning"]
    }

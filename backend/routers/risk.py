from fastapi import APIRouter
from models.schemas import RiskInput, ToneInput
from services.risk_engine import risk_engine
from services.tone_analyser import tone_analyzer

router = APIRouter()

@router.post("/evaluate")
async def evaluate_risk(data: RiskInput):
    return risk_engine.calculate_score(data)

@router.post("/tone")
async def analyze_tone(data: ToneInput):
    return tone_analyzer.analyze_input(data.audio_pitch, data.speech_rate, data.walking_speed)

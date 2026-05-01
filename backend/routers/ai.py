from fastapi import APIRouter
from models.schemas import MLVoiceInput, MLShakeInput
from services.ml_engine import ml_engine

router = APIRouter()

@router.post("/voice-analysis")
async def analyze_voice(data: MLVoiceInput):
    result = ml_engine.analyze_voice(data.pitch_variance, data.amplitude_spike, data.speech_rate)
    return result

@router.post("/shake-detection")
async def detect_shake(data: MLShakeInput):
    result = ml_engine.detect_shake(data.max_accel, data.accel_variance, data.duration_ms)
    return result

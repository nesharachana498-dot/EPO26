from pydantic import BaseModel
from typing import List, Optional

class RiskInput(BaseModel):
    time_of_day: int # 0-23
    location_type: str # residential, industrial, etc.
    heart_rate: Optional[int] = 75
    speed: float # km/h
    audio_db: float # ambient noise level
    lat: Optional[float] = 12.9716
    lng: Optional[float] = 77.5946

class ToneInput(BaseModel):
    audio_pitch: float
    speech_rate: float
    walking_speed: float

class DeceptionRequest(BaseModel):
    threat_level: str
    user_profile: str
    location_context: str

class RouteResponse(BaseModel):
    id: str
    coords: List[List[float]]
    risk_score: float
    reasoning: str

class MLVoiceInput(BaseModel):
    pitch_variance: float
    amplitude_spike: float
    speech_rate: float

class MLShakeInput(BaseModel):
    max_accel: float
    accel_variance: float
    duration_ms: float
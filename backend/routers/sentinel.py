from fastapi import APIRouter
from services.sentinel_engine import sentinel_engine
from pydantic import BaseModel

router = APIRouter()

class DispatchRequest(BaseModel):
    lat: float
    lng: float
    reason: str

@router.post("/dispatch")
async def dispatch_sentinel(data: DispatchRequest):
    return sentinel_engine.simulate_drone_dispatch(data.lat, data.lng, data.reason)

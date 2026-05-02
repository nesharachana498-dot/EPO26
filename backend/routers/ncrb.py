from fastapi import APIRouter
from services.ncrb_engine import ncrb_engine
from pydantic import BaseModel

router = APIRouter()

@router.get("/hotspots")
async def get_ncrb_hotspots(lat: float, lng: float):
    return ncrb_engine.get_nearby_hotspots(lat, lng)

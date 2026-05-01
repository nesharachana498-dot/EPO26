from fastapi import APIRouter
from services.route_engine import RouteEngine

router = APIRouter()
route_engine = RouteEngine()

@router.get("/")
async def get_adversarial_routes(lat: float = 12.9716, lng: float = 77.5946):
    return route_engine.get_leaflet_routes(lat, lng)

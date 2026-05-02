from fastapi import APIRouter
from services.route_engine import RouteEngine

router = APIRouter()
route_engine = RouteEngine()

@router.get("/")
async def get_adversarial_routes(
    start_lat: float = 12.9716, 
    start_lng: float = 77.5946,
    dest_lat: float = 12.9350,
    dest_lng: float = 77.6200
):
    return route_engine.get_leaflet_routes(start_lat, start_lng, dest_lat, dest_lng)

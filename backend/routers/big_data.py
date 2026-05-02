from fastapi import APIRouter
from services.big_data_engine import big_data_engine
import pandas as pd
from pydantic import BaseModel

router = APIRouter()

@router.get("/analyze")
async def analyze_sector(lat: float, lng: float):
    return big_data_engine.query_risk_clusters(lat, lng)

@router.get("/sample")
async def get_sample_record():
    df = pd.read_parquet(big_data_engine.data_path)
    # Return one random record for simulation
    return df.sample(1).to_dict('records')[0]

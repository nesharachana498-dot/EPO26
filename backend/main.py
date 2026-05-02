from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import risk, deception, routes, sos, ai, prediction, sentinel, ncrb, big_data

app = FastAPI(title="SafeGuardian AI")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(risk.router, prefix="/api/risk", tags=["Risk"])
app.include_router(deception.router, prefix="/api/deception", tags=["Deception"])
app.include_router(routes.router, prefix="/api/routes", tags=["Routes"])
app.include_router(sos.router, prefix="/api/sos", tags=["SOS"])
app.include_router(ai.router, prefix="/api/ml", tags=["AI"])
app.include_router(prediction.router, prefix="/api/predict", tags=["Prediction"])
app.include_router(sentinel.router, prefix="/api/sentinel", tags=["Sentinel"])
app.include_router(ncrb.router, prefix="/api/ncrb", tags=["NCRB"])
app.include_router(big_data.router, prefix="/api/bigdata", tags=["BigData"])

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8011)
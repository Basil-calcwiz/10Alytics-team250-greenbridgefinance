
from fastapi import FastAPI

from src.api.predictor import predict_financial_readiness
from src.api.recommender import generate_recommendations
from src.api.simulator import simulate_growth

app = FastAPI(title="GreenBridge Finance API")

#simulator endpoint
@app.post("/simulate-growth")
def simulate(payload: dict):

    return simulate_growth(
        payload["financial_access"],
        payload["digital_readiness"],
        payload["innovation"],
        payload["sustainability"],
        payload.get("delta_financial_access", 0),
        payload.get("delta_digital", 0),
        payload.get("delta_innovation", 0),
        payload.get("delta_sustainability", 0),
    )
    
#recommender endpoint
    
@app.post("/recommendations")
def recommendations(payload: dict):

    return {
        "recommendations":
        generate_recommendations(
            payload["financial_access"],
            payload["digital_readiness"],
            payload["innovation"],
            payload["sustainability"],
        )
    }
#predictor endpoint 
@app.post("/predict-readiness")
def predict(payload: dict):

    prediction = predict_financial_readiness(
        payload["features"]
    )

    return {
        "readiness_level": prediction
    }   
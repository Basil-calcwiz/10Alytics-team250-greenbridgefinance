from fastapi import FastAPI

from simulator import simulate_growth
from recommender import generate_recommendations

app = FastAPI()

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
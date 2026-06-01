from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import joblib
import numpy as np
import os
from typing import Dict

app = FastAPI(title="Faattsoo ML Service")

# Request Model
class PredictionRequest(BaseModel):
    previous_day_customers: float
    same_day_last_week: float
    holiday: bool
    event_nearby: bool
    day_of_week: int

# Response Model
class PredictionResponse(BaseModel):
    prediction: int
    status: str = "success"

# Load model
BASE_DIR = os.path.dirname(__file__)
model_path = os.path.join(BASE_DIR, "model.pkl")

try:
    model = joblib.load(model_path)
except Exception as e:
    print(f"Error loading model: {e}")
    model = None

@app.get("/health")
def health_check() -> Dict[str, str]:
    return {"status": "healthy", "model_loaded": str(model is not None)}

@app.post("/predict", response_model=PredictionResponse)
def predict(data: PredictionRequest) -> PredictionResponse:
    if model is None:
        raise HTTPException(status_code=503, detail="Model not loaded")

    try:
        # Prepare features in the same order as training
        features = np.array([[
            data.previous_day_customers,
            data.same_day_last_week,
            1 if data.holiday else 0,
            1 if data.event_nearby else 0,
            data.day_of_week
        ]])

        prediction = model.predict(features)[0]
        
        return PredictionResponse(prediction=max(0, int(round(prediction))))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Prediction error: {str(e)}")
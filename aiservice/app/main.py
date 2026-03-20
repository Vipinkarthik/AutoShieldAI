from pathlib import Path

import joblib
import numpy as np
from fastapi import FastAPI, HTTPException

from .schemas import FraudRequest, RiskRequest
from .train_models import train_all

app = FastAPI(title="AutoShield AI Service", version="1.0.0")

BASE_DIR = Path(__file__).resolve().parent
MODEL_DIR = BASE_DIR / "models"
RISK_MODEL_PATH = MODEL_DIR / "risk_model.pkl"
FRAUD_MODEL_PATH = MODEL_DIR / "fraud_model.pkl"
METRICS_PATH = MODEL_DIR / "metrics.json"


def _load_or_train_models():
    if not RISK_MODEL_PATH.exists() or not FRAUD_MODEL_PATH.exists():
        train_all()

    risk_artifact = joblib.load(RISK_MODEL_PATH)
    fraud_model = joblib.load(FRAUD_MODEL_PATH)
    return risk_artifact, fraud_model


risk_artifact, fraud_model = _load_or_train_models()
risk_model = risk_artifact["model"]
time_map = risk_artifact["time_map"]
risk_accuracy = risk_artifact["accuracy"]


@app.get("/")
def root():
    return {
        "message": "AutoShield FastAPI service running",
        "risk_model_accuracy": round(float(risk_accuracy), 4),
    }


@app.post("/predict-risk")
def predict_risk(payload: RiskRequest):
    try:
        time_encoded = time_map.get(payload.time_of_day.lower())
        if time_encoded is None:
            raise HTTPException(status_code=400, detail="Invalid time_of_day value")

        features = np.array([
            [
                payload.temperature,
                payload.rainfall,
                payload.AQI,
                payload.order_density,
                time_encoded,
            ]
        ])

        probability = float(risk_model.predict_proba(features)[0][1])
        risk_score = round(probability, 4)

        return {
            "risk_score": risk_score,
            "disruption_probability": risk_score,
        }
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc


@app.post("/detect-fraud")
def detect_fraud(payload: FraudRequest):
    try:
        features = np.array(
            [[payload.user_activity, payload.location_data, payload.claim_frequency]]
        )
        prediction = fraud_model.predict(features)[0]
        fraud_flag = bool(prediction == -1)

        return {"fraud_flag": fraud_flag}
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc

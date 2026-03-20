import json
from pathlib import Path

import joblib
import numpy as np
from sklearn.ensemble import IsolationForest, RandomForestClassifier
from sklearn.metrics import accuracy_score
from sklearn.model_selection import train_test_split

MODEL_DIR = Path(__file__).resolve().parent / "models"
MODEL_DIR.mkdir(parents=True, exist_ok=True)

TIME_MAP = {
    "morning": 0,
    "afternoon": 1,
    "evening": 2,
    "night": 3,
}


def _generate_risk_dataset(n_samples: int = 12000, seed: int = 42):
    rng = np.random.default_rng(seed)

    temperature = rng.uniform(16, 45, n_samples)
    rainfall = rng.uniform(0, 110, n_samples)
    aqi = rng.uniform(40, 450, n_samples)
    order_density = rng.uniform(0.1, 1.0, n_samples)
    time_of_day = rng.integers(0, 4, n_samples)

    score = (
        (rainfall > 45).astype(int) * 0.34
        + (aqi > 300).astype(int) * 0.34
        + ((1 - order_density) > 0.6).astype(int) * 0.25
        + (temperature > 36).astype(int) * 0.05
        + (time_of_day == 2).astype(int) * 0.02
    )

    y = (score > 0.45).astype(int)
    X = np.column_stack([temperature, rainfall, aqi, order_density, time_of_day])
    return X, y


def train_risk_model():
    X, y = _generate_risk_dataset()
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )

    model = RandomForestClassifier(
        n_estimators=320,
        max_depth=16,
        min_samples_split=3,
        random_state=42,
        class_weight="balanced_subsample",
    )
    model.fit(X_train, y_train)

    preds = model.predict(X_test)
    acc = accuracy_score(y_test, preds)

    artifact = {
        "model": model,
        "time_map": TIME_MAP,
        "accuracy": float(acc),
    }

    joblib.dump(artifact, MODEL_DIR / "risk_model.pkl")
    return acc


def _generate_fraud_dataset(n_samples: int = 10000, seed: int = 42):
    rng = np.random.default_rng(seed)

    user_activity = rng.uniform(0, 1, n_samples)
    location_data = rng.uniform(0, 1, n_samples)
    claim_frequency = rng.integers(0, 12, n_samples)

    X = np.column_stack([user_activity, location_data, claim_frequency])
    return X


def train_fraud_model():
    X = _generate_fraud_dataset()
    model = IsolationForest(
        n_estimators=250,
        contamination=0.08,
        random_state=42,
    )
    model.fit(X)
    joblib.dump(model, MODEL_DIR / "fraud_model.pkl")


def train_all():
    risk_accuracy = train_risk_model()
    train_fraud_model()

    with open(MODEL_DIR / "metrics.json", "w", encoding="utf-8") as f:
        json.dump({"risk_accuracy": risk_accuracy}, f, indent=2)

    return risk_accuracy


if __name__ == "__main__":
    accuracy = train_all()
    print(f"Risk model accuracy: {accuracy:.4f}")

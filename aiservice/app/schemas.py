from pydantic import BaseModel, Field


class RiskRequest(BaseModel):
    temperature: float
    rainfall: float
    AQI: float = Field(..., alias="AQI")
    order_density: float
    time_of_day: str


class FraudRequest(BaseModel):
    user_activity: float
    location_data: float
    claim_frequency: float

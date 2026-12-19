from pydantic import BaseModel, ConfigDict, Field

from datetime import datetime


class VisitRecordsCreate(BaseModel):
    readings: str = Field(min_length=1)
    diagnosis: str | None = None
    recommendations: str | None = None


class VisitRecordOut(BaseModel):
    id: int
    appointment_id: int
    readings: str
    diagnosis: str | None
    recommendations: str | None
    created_at: datetime

    model_config=ConfigDict(from_attributes=True)
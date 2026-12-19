from pydantic import BaseModel, ConfigDict, Field

from datetime import datetime


class AppointmentCreate(BaseModel):
    doctor_id: int
    starts_at: datetime
    service: str = Field(min_length=2, max_length=150)



class AppointmentOut(BaseModel):
    id: int
    doctor_id: int
    starts_at: datetime
    service: str
    status: str

    model_config = ConfigDict(from_attributes=True)

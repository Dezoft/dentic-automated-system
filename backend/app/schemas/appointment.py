from pydantic import BaseModel, ConfigDict, Field

from datetime import datetime

from app.schemas.user import DoctorShort, PatientShort
from app.schemas.visit_record import VisitRecordOut

class AppointmentCreate(BaseModel):
    doctor_id: int
    starts_at: datetime
    service: str = Field(min_length=2, max_length=150)



class AppointmentOut(BaseModel):
    id: int
    doctor_id: int
    doctor: DoctorShort
    starts_at: datetime
    service: str
    status: str
    visit_record: VisitRecordOut | None = None

    model_config = ConfigDict(from_attributes=True)


class DoctorAppointmentOut(BaseModel):
    id: int
    starts_at: datetime
    service: str
    status: str
    patient: PatientShort


    model_config = ConfigDict(from_attributes=True)

class AdminAppointmentsOut(BaseModel):
    id: int
    starts_at: datetime
    service: str
    status: str
    patient: PatientShort
    doctor: DoctorShort

    model_config=ConfigDict(from_attributes=True)
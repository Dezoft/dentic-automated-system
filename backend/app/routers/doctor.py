from fastapi import APIRouter, Depends, HTTPException

from sqlalchemy import select
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from datetime import datetime, timezone

from app.db import get_db
from app.deps import get_current_user, require_role
from app.models.user import User
from app.schemas.user import UserOut
from app.schemas.appointment import AppointmentCreate, AppointmentOut
from app.models.appointment import Appointment
from app.schemas.user import PatientShort
from app.schemas.appointment import DoctorAppointmentOut

router = APIRouter(prefix="/doctor", tags=["doctor"])


@router.get("/appointments", response_model=list[DoctorAppointmentOut])
def get_doctor_appointments(doctor: User = Depends(require_role("doctor")), db: Session = Depends(get_db)):
    doctor_appointments = db.scalars(select(Appointment).where(Appointment.doctor_id == doctor.id).order_by(Appointment.starts_at)).all()
    return doctor_appointments
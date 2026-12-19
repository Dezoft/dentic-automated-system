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
from app.schemas.user import DoctorShort

router = APIRouter(tags=["patient"])

@router.get("/doctors", response_model=list[DoctorShort])
def get_all_doctors(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    doctors = db.scalars(select(User).where(User.role == "doctor", User.is_active)).all()
    return doctors



@router.post("/appointments", response_model=AppointmentOut, status_code=201)
def create_appointment(data: AppointmentCreate, patient: User = Depends(require_role("patient")), db: Session = Depends(get_db)):
    doctor = db.get(User, data.doctor_id)
    if doctor is None or doctor.role != "doctor" or not doctor.is_active:
        raise HTTPException(
            status_code = 404,
            detail = "Врач не найден",
        )
    
    starts_at = data.starts_at
    if starts_at.tzinfo is None:
        starts_at = starts_at.replace(tzinfo=timezone.utc)
    
    if starts_at < datetime.now(timezone.utc):
        raise HTTPException(
            status_code=400,
            detail="Нельзя записаться на прошедшее время"
        )

    appointment = Appointment(
        patient_id = patient.id,
        doctor_id = data.doctor_id,
        starts_at = starts_at,
        service = data.service
    )

    try:
        db.add(appointment)
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Это время уже занято"
        )

    db.refresh(appointment)
    return appointment
    

@router.get("/appointments/my", response_model=list[AppointmentOut])
def get_my_appointments(patient: User = Depends(require_role("patient")), db: Session = Depends(get_db)):
    appointments = db.scalars(select(Appointment).where(Appointment.patient_id == patient.id).order_by(Appointment.starts_at)).all()
    return appointments
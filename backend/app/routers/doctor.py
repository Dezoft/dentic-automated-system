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
from app.schemas.visit_record import VisitRecordOut, VisitRecordsCreate
from app.models.visit_record import VisitRecord



router = APIRouter(prefix="/doctor", tags=["doctor"])


@router.get("/appointments", response_model=list[DoctorAppointmentOut])
def get_doctor_appointments(doctor: User = Depends(require_role("doctor")), db: Session = Depends(get_db)):
    doctor_appointments = db.scalars(select(Appointment).where(Appointment.doctor_id == doctor.id).order_by(Appointment.starts_at)).all()
    return doctor_appointments


@router.post("/appointments/{appointment_id}/record", response_model=VisitRecordOut, status_code=201)
def create_visit_record(appointment_id: int, data: VisitRecordsCreate, doctor: User = Depends(require_role("doctor")), db: Session = Depends(get_db)):
    appointment = db.get(Appointment, appointment_id)

    if appointment is None or appointment.doctor_id != doctor.id:
        raise HTTPException(
            status_code=404,
            detail="Приём не найден"
        )

    if appointment.status == "cancelled":
        raise HTTPException(
            status_code=400,
            detail="Приём отменён"
        )

    visit_record = db.scalar(select(VisitRecord).where(VisitRecord.appointment_id == appointment_id))

    if visit_record:
        raise HTTPException(
            status_code=409,
            detail="Уже есть запись на этот приём"
        )

    
    visit_record = VisitRecord(
        appointment_id = appointment_id,
        readings = data.readings,
        diagnosis = data.diagnosis,
        recommendations = data.recommendations
    )

    db.add(visit_record)
    appointment.status = "completed"
    db.commit()
    db.refresh(visit_record)

    return visit_record
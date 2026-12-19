from fastapi import APIRouter, Depends, HTTPException

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db import get_db
from app.deps import require_role
from app.models.user import User
from app.schemas.user import UserOut, DoctorCreate
from app.security import hash_password
from app.schemas.appointment import AdminAppointmentsOut
from app.models import Appointment


router = APIRouter(prefix="/admin", tags=["admin"])

@router.post("/doctors", response_model=UserOut, status_code=201, dependencies=[Depends(require_role("admin"))])
def create_doctor(data: DoctorCreate, db: Session = Depends(get_db)):
    existing = db.scalar(select(User).where(User.email == data.email))
    if existing:
        raise HTTPException(
            status_code = 409,
            detail = "Email уже зарегистрирован"
        )
    
    doctor = User(
        email = data.email,
        full_name = data.full_name,
        phone = data.phone,
        role = "doctor",
        password_hash = hash_password(data.password),
        specialization = data.specialization
    )

    db.add(doctor)
    db.commit()
    db.refresh(doctor)

    return doctor


@router.get("/appointments", response_model=list[AdminAppointmentsOut], dependencies=[Depends(require_role("admin"))])
def get_appointments(db: Session = Depends(get_db)):
    appointments = db.scalars(select(Appointment).order_by(Appointment.starts_at)).all()
    return appointments
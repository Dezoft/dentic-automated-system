from fastapi import APIRouter, Depends, HTTPException

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db import get_db
from app.deps import require_role
from app.models.user import User
from app.schemas.user import UserOut, DoctorCreate
from app.security import hash_password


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

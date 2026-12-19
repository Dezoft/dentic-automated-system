from fastapi import APIRouter, Depends

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db import get_db
from app.deps import get_current_user
from app.models.user import User
from app.schemas.user import UserOut


router = APIRouter(tags=["patient"])

@router.get("/doctors", response_model=list[UserOut])
def get_all_doctors(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    doctors = db.scalars(select(User).where(User.role == "doctor", User.is_active)).all()
    return doctors
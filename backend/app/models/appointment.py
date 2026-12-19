from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy import DateTime, func, Index, text, ForeignKey, String

from app.db import Base

from app.models.user import User

from datetime import datetime

class Appointment(Base):
    __tablename__ = "appointments"
    id: Mapped[int] = mapped_column(primary_key=True)
    patient_id: Mapped[int] = mapped_column(ForeignKey(User.id))
    doctor_id: Mapped[int] = mapped_column(ForeignKey(User.id))
    service: Mapped[str] = mapped_column(String(150))
    starts_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    status: Mapped[str] = mapped_column(String(20), default="scheduled")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    visit_record: Mapped["VisitRecord | None"] = relationship(back_populates="appointment")
    patient: Mapped["User"] = relationship(foreign_keys=[patient_id])
    doctor: Mapped["User"] = relationship(foreign_keys=[doctor_id])

    __table_args__ = (
        Index(
            "uq_doctor_slot", "doctor_id", "starts_at",
            unique=True,
            postgresql_where=text("status != 'cancelled'"),
        ),
    )
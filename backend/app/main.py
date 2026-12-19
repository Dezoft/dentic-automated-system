from fastapi import FastAPI

from app.routers import auth
from app.routers import admin
from app.routers import patient
from app.routers import doctor

app = FastAPI()

app.include_router(auth.router)
app.include_router(admin.router)
app.include_router(patient.router)
app.include_router(doctor.router)
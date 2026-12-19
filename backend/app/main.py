from fastapi import FastAPI

from app.routers import auth
from app.routers import admin
from app.routers import patient

app = FastAPI()

app.include_router(auth.router)
app.include_router(admin.router)
app.include_router(patient.router)
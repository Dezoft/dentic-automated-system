from pydantic import BaseModel, ConfigDict, Field, EmailStr

class UserOut(BaseModel):
    id: int
    email: str
    full_name: str
    phone: str
    role: str
    specialization: str | None

    model_config = ConfigDict(from_attributes=True)



class DoctorCreate(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8)
    full_name: str
    phone: str | None = None
    specialization: str = Field(min_length=2, max_length=100)



class DoctorShort(BaseModel):
    id: int
    full_name: str
    specialization: str | None

    model_config = ConfigDict(from_attributes=True)


class PatientShort(BaseModel):
    id: int
    full_name: str
    phone: str

    model_config=ConfigDict(from_attributes=True)


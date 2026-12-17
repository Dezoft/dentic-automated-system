from pydantic import BaseModel, ConfigDict

class UserOut(BaseModel):
    id: int
    email: str
    full_name: str
    phone: str
    role: str
    specialization: str | None

    model_config = ConfigDict(from_attributes=True)
from pydantic import BaseModel
from typing import Optional

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    username: Optional[str] = None

class UserBase(BaseModel):
    email: str
    full_name: Optional[str] = None

class UserCreate(UserBase):
    password: str
    hospital_name: str # For registration

class UserLogin(BaseModel):
    email: str
    password: str

class User(UserBase):
    id: int
    is_active: bool
    role: str
    hospital_id: int

    class Config:
        orm_mode = True

class HospitalBase(BaseModel):
    name: str
    location: str

class HospitalCreate(HospitalBase):
    admin_email: str
    admin_password: str
    admin_name: str

class Hospital(HospitalBase):
    id: int
    subscription_tier: str

    class Config:
        orm_mode = True

from pydantic import BaseModel, EmailStr
from typing import Optional, List

# ---------- User Schemas ----------

class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str
    role: str  # "teacher" or "student"
    roll_no: Optional[str] = None  # required if role == student


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserOut(BaseModel):
    id: int
    name: str
    email: EmailStr
    role: str
    roll_no: Optional[str]

    class Config:
        orm_mode = True

# ---------- Class Schemas ----------

class ClassCreate(BaseModel):
    name: str
    code: str  # unique identifier e.g., "CS101-A"


class ClassOut(BaseModel):
    id: int
    name: str
    code: str
    teacher_id: int

    class Config:
        orm_mode = True

class EnrollmentOut(BaseModel):
    id: int
    class_id: int
    student_id: int

    model_config = {"from_attributes": True}

class AttendanceSessionOut(BaseModel):
    id: int
    class_id: int
    is_active: int

    model_config = {"from_attributes": True}


class AttendanceRecordOut(BaseModel):
    id: int
    session_id: int
    student_id: int
    timestamp: str

    model_config = {"from_attributes": True}

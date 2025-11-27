from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from pydantic import BaseModel, EmailStr

from deps import get_db
from models import Class, Enrollment, User
from schemas import ClassCreate, ClassOut, EnrollmentOut
from auth import get_current_user

router = APIRouter(prefix="/classes", tags=["Classes"])


@router.post("/", response_model=ClassOut)
def create_class(
    payload: ClassCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "teacher":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only teachers can create classes"
        )

    existing = db.query(Class).filter(Class.code == payload.code).first()
    if existing:
        raise HTTPException(status_code=400, detail="Class code already exists")

    new_class = Class(
        name=payload.name,
        code=payload.code,
        teacher_id=current_user.id
    )
    db.add(new_class)
    db.commit()
    db.refresh(new_class)
    return new_class


@router.get("/", response_model=list[ClassOut])
def list_classes(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # teacher → only their classes; student → all classes
    if current_user.role == "teacher":
        classes = db.query(Class).filter(Class.teacher_id == current_user.id).all()
    else:
        classes = db.query(Class).all()
    return classes


# ---------- NEW: Student enrolls in a class ----------

@router.post("/{class_id}/enroll", response_model=EnrollmentOut)
def enroll_in_class(
    class_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "student":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only students can enroll in classes"
        )

    clazz = db.query(Class).filter(Class.id == class_id).first()
    if not clazz:
        raise HTTPException(status_code=404, detail="Class not found")

    # check if already enrolled
    existing = (
        db.query(Enrollment)
        .filter(
            Enrollment.class_id == class_id,
            Enrollment.student_id == current_user.id,
        )
        .first()
    )
    if existing:
        raise HTTPException(status_code=400, detail="Already enrolled in this class")

    enrollment = Enrollment(class_id=class_id, student_id=current_user.id)
    db.add(enrollment)
    db.commit()
    db.refresh(enrollment)
    return enrollment


# ---------- NEW: Student's enrolled classes ----------

@router.get("/enrolled", response_model=list[ClassOut])
def list_enrolled_classes(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if current_user.role != "student":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only students can view enrolled classes"
        )

    classes = (
        db.query(Class)
        .join(Enrollment, Enrollment.class_id == Class.id)
        .filter(Enrollment.student_id == current_user.id)
        .all()
    )
    return classes


# ---------- NEW: Teacher: list students in a class ----------

class StudentInClass(BaseModel):
    id: int
    name: str
    email: EmailStr
    roll_no: str | None

    model_config = {"from_attributes": True}


@router.get("/{class_id}/students", response_model=list[StudentInClass])
def list_students_in_class(
    class_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if current_user.role != "teacher":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only teachers can view class students"
        )

    clazz = db.query(Class).filter(Class.id == class_id).first()
    if not clazz or clazz.teacher_id != current_user.id:
        raise HTTPException(status_code=404, detail="Class not found or not yours")

    students = (
        db.query(User)
        .join(Enrollment, Enrollment.student_id == User.id)
        .filter(Enrollment.class_id == class_id)
        .all()
    )
    return students

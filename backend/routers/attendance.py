from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from datetime import datetime

from deps import get_db
from auth import get_current_user
from models import Class, Enrollment, AttendanceSession, AttendanceRecord, User
from schemas import AttendanceSessionOut, AttendanceRecordOut

router = APIRouter(prefix="/attendance", tags=["Attendance"])


# 👉 Teacher starts a session
@router.post("/start/{class_id}", response_model=AttendanceSessionOut)
def start_session(
    class_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "teacher":
        raise HTTPException(403, "Only teachers can start sessions")

    clazz = db.query(Class).filter(Class.id == class_id).first()
    if not clazz or clazz.teacher_id != current_user.id:
        raise HTTPException(404, "Class not found or not owned")

    # Close existing active sessions
    db.query(AttendanceSession).filter(
        AttendanceSession.class_id == class_id,
        AttendanceSession.is_active == 1
    ).update({AttendanceSession.is_active: 0})

    session = AttendanceSession(class_id=class_id)
    db.add(session)
    db.commit()
    db.refresh(session)

    return session


# 👉 Teacher stops a session
@router.post("/stop/{session_id}")
def stop_session(
    session_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    session = db.query(AttendanceSession).filter(AttendanceSession.id == session_id).first()

    if not session:
        raise HTTPException(404, "Session not found")

    clazz = db.query(Class).filter(Class.id == session.class_id).first()
    if clazz.teacher_id != current_user.id:
        raise HTTPException(403, "Not your class")

    session.is_active = 0
    db.commit()

    return {"message": "Session ended"}


# 👉 Student marks attendance
@router.post("/mark/{session_id}", response_model=AttendanceRecordOut)
def mark_attendance(
    session_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "student":
        raise HTTPException(403, "Only students can mark attendance")

    session = db.query(AttendanceSession).filter(
        AttendanceSession.id == session_id,
        AttendanceSession.is_active == 1
    ).first()

    if not session:
        raise HTTPException(400, "Session not active")

    # Check enrollment
    enrolled = db.query(Enrollment).filter(
        Enrollment.class_id == session.class_id,
        Enrollment.student_id == current_user.id
    ).first()

    if not enrolled:
        raise HTTPException(403, "You are not enrolled in this class")

    # Check duplicate attendance
    exists = db.query(AttendanceRecord).filter(
        AttendanceRecord.session_id == session_id,
        AttendanceRecord.student_id == current_user.id
    ).first()

    if exists:
        raise HTTPException(400, "Already marked present")

    record = AttendanceRecord(
        session_id=session_id,
        student_id=current_user.id,
        timestamp=str(datetime.now())
    )

    db.add(record)
    db.commit()
    db.refresh(record)
    return record


# 👉 Teacher views attendance
@router.get("/records/{session_id}", response_model=list[AttendanceRecordOut])
def view_attendance(
    session_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    session = db.query(AttendanceSession).filter(AttendanceSession.id == session_id).first()

    if not session:
        raise HTTPException(404, "Session not found")

    clazz = db.query(Class).filter(Class.id == session.class_id).first()

    if clazz.teacher_id != current_user.id:
        raise HTTPException(403, "Not your class")

    records = db.query(AttendanceRecord).filter(
        AttendanceRecord.session_id == session_id
    ).all()

    return records

@router.get("/active/{class_id}")
def get_active_session(class_id: int, db: Session = Depends(get_db)):
    session = (
        db.query(AttendanceSession)
        .filter(
            AttendanceSession.class_id == class_id,
            AttendanceSession.is_active == True
        )
        .first()
    )
    if session:
        return session
    return {"active": False}
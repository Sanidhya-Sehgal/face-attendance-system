from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from database import Base, engine
from routers import users, classes, attendance

# Create tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Face Recognition Attendance System - Backend")

# CORS for frontend (Vite default: http://localhost:5173)
origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:5174",
    "http://127.0.0.1:5174"
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(users.router)
app.include_router(classes.router)
app.include_router(attendance.router)


@app.get("/")
def home():
    return {"message": "Backend is running"}

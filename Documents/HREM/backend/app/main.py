import os
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request, status
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy import select

from app.core.config import settings
from app.core.database import Base, engine, AsyncSession
from app.api.v1 import api_router
from app.core.security import get_password_hash
from app.models.user import User
from app.models.employee import Employee
from app.models.department import Department
from datetime import date

async def seed_data():
    """Seed default records (Admin, HR, and Employee) if the DB is blank."""
    from app.core.database import SessionLocal
    async with SessionLocal() as db:
        # Check if users already exist
        res = await db.execute(select(User).limit(1))
        if res.scalars().first():
            return  # Already seeded
            
        print("[DB SEED] Seeding initial database records...")
        
        # 1. Create Default Admin
        admin_user = User(
            email="admin@example.com",
            hashed_password=get_password_hash("admin123"),
            role="ADMIN",
            is_active=True,
            is_verified=True
        )
        db.add(admin_user)

        # 2. Create Default HR Manager
        hr_user = User(
            email="hr@example.com",
            hashed_password=get_password_hash("hr1234"),
            role="HR_MANAGER",
            is_active=True,
            is_verified=True
        )
        db.add(hr_user)

        # 3. Create Default Employee User
        emp_user = User(
            email="employee@example.com",
            hashed_password=get_password_hash("employee123"),
            role="EMPLOYEE",
            is_active=True,
            is_verified=True
        )
        db.add(emp_user)
        await db.commit()

        # 4. Create standard Departments
        hr_dept = Department(name="Human Resources", code="DEPT-HR", description="HR management and staffing")
        eng_dept = Department(name="Engineering", code="DEPT-ENG", description="Software development team")
        db.add(hr_dept)
        db.add(eng_dept)
        await db.commit()
        await db.refresh(hr_dept)
        await db.refresh(eng_dept)

        # 5. Create associated Employee Profiles
        hr_profile = Employee(
            user_id=hr_user.id,
            first_name="Jane",
            last_name="HR",
            employee_id="EMP-1001",
            department_id=hr_dept.id,
            phone="+15550192",
            personal_email="jane.hr@personal.com",
            work_email=hr_user.email,
            job_title="HR Director",
            hire_date=date(2023, 1, 15),
            status="ACTIVE",
            salary=7500.0,
            documents=[]
        )
        
        emp_profile = Employee(
            user_id=emp_user.id,
            first_name="John",
            last_name="Developer",
            employee_id="EMP-1002",
            department_id=eng_dept.id,
            phone="+15550293",
            personal_email="john.dev@personal.com",
            work_email=emp_user.email,
            job_title="Full Stack Software Engineer",
            hire_date=date(2024, 3, 10),
            status="ACTIVE",
            salary=6200.0,
            documents=[]
        )

        db.add(hr_profile)
        db.add(emp_profile)
        await db.commit()

        # Set HR Department Manager
        hr_dept.manager_id = hr_profile.id
        db.add(hr_dept)
        await db.commit()
        print("[DB SEED] Database seeding finished successfully!")

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Setup folders
    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    os.makedirs(os.path.join(settings.UPLOAD_DIR, "avatars"), exist_ok=True)
    os.makedirs(os.path.join(settings.UPLOAD_DIR, "documents"), exist_ok=True)
    os.makedirs(os.path.join(settings.UPLOAD_DIR, "payslips"), exist_ok=True)
    os.makedirs(os.path.join(settings.UPLOAD_DIR, "emails"), exist_ok=True)

    # Initialize SQLite or Postgres tables dynamically
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    # Seed Database
    await seed_data()
    yield

# Ensure directory exists before mounting StaticFiles at module load time
os.makedirs(settings.UPLOAD_DIR, exist_ok=True)

app = FastAPI(
    title=settings.PROJECT_NAME,
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
    lifespan=lifespan
)

# CORS Policy configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:5174"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount files access endpoint
app.mount("/uploads", StaticFiles(directory=settings.UPLOAD_DIR), name="uploads")

# Global exception handlers
@app.exception_handler(ValueError)
async def value_error_handler(request: Request, exc: ValueError):
    return JSONResponse(
        status_code=status.HTTP_400_BAD_REQUEST,
        content={"detail": str(exc)},
    )

@app.get("/")
def read_root():
    return {
        "status": "online",
        "project": settings.PROJECT_NAME,
        "docs": "/docs"
    }

app.include_router(api_router, prefix=settings.API_V1_STR)

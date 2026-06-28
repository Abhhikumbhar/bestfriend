from sqlalchemy import Column, Integer, String, Date, Float, Boolean, DateTime, ForeignKey, JSON
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.core.database import Base

class Employee(Base):
    __tablename__ = "employees"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    first_name = Column(String, nullable=False)
    last_name = Column(String, nullable=False)
    employee_id = Column(String, unique=True, index=True, nullable=False)  # e.g., EMP-001
    department_id = Column(Integer, ForeignKey("departments.id", ondelete="SET NULL"), nullable=True)
    
    phone = Column(String, nullable=True)
    personal_email = Column(String, nullable=True)
    work_email = Column(String, nullable=True)
    job_title = Column(String, nullable=False)
    hire_date = Column(Date, nullable=False)
    status = Column(String, default="ACTIVE", nullable=False)  # ACTIVE, TERMINATED, ON_LEAVE
    salary = Column(Float, default=0.0, nullable=False)
    profile_picture_url = Column(String, nullable=True)
    documents = Column(JSON, default=list, nullable=True)  # List of dicts: {"name": str, "url": str}

    # Soft Delete
    is_deleted = Column(Boolean, default=False, nullable=False)
    deleted_at = Column(DateTime(timezone=True), nullable=True)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now(), server_default=func.now())

    # Relationships
    user = relationship("User", back_populates="employee")
    department = relationship(
        "Department",
        back_populates="employees",
        foreign_keys=[department_id]
    )
    attendance_records = relationship("Attendance", back_populates="employee", cascade="all, delete-orphan")
    leave_requests = relationship("LeaveRequest", back_populates="employee", cascade="all, delete-orphan")
    payrolls = relationship("Payroll", back_populates="employee", cascade="all, delete-orphan")

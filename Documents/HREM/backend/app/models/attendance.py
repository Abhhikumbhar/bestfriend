from sqlalchemy import Column, Integer, Date, DateTime, Float, String, ForeignKey, UniqueConstraint
from sqlalchemy.orm import relationship
from app.core.database import Base

class Attendance(Base):
    __tablename__ = "attendance"

    id = Column(Integer, primary_key=True, index=True)
    employee_id = Column(Integer, ForeignKey("employees.id", ondelete="CASCADE"), nullable=False)
    date = Column(Date, nullable=False, index=True)
    check_in = Column(DateTime(timezone=True), nullable=True)
    check_out = Column(DateTime(timezone=True), nullable=True)
    working_hours = Column(Float, default=0.0, nullable=False)
    status = Column(String, default="PRESENT", nullable=False)  # PRESENT, ABSENT, LATE, HALF_DAY

    # Relationships
    employee = relationship("Employee", back_populates="attendance_records")

    # Ensure uniqueness of employee and date combination
    __table_args__ = (
        UniqueConstraint("employee_id", "date", name="uq_employee_date"),
    )

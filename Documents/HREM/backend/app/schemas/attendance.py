from datetime import date, datetime
from typing import Optional, List
from pydantic import BaseModel, Field

class AttendanceBase(BaseModel):
    employee_id: int
    date: date
    check_in: Optional[datetime] = None
    check_out: Optional[datetime] = None
    working_hours: float = Field(default=0.0, ge=0.0)
    status: str = Field(default="PRESENT", description="PRESENT, ABSENT, LATE, HALF_DAY")

class AttendanceCreate(BaseModel):
    employee_id: int
    date: date
    check_in: Optional[datetime] = None
    status: Optional[str] = "PRESENT"

class AttendanceCheckIn(BaseModel):
    pass  # Automatically gets current time and maps to logged-in user's employee ID

class AttendanceCheckOut(BaseModel):
    pass  # Automatically updates current day's clock-out

class AttendanceUpdate(BaseModel):
    check_in: Optional[datetime] = None
    check_out: Optional[datetime] = None
    status: Optional[str] = None
    working_hours: Optional[float] = None

class EmployeeAttendanceResponse(BaseModel):
    id: int
    first_name: str
    last_name: str
    employee_id: str

    class Config:
        from_attributes = True

class AttendanceResponse(BaseModel):
    id: int
    employee_id: int
    date: date
    check_in: Optional[datetime] = None
    check_out: Optional[datetime] = None
    working_hours: float
    status: str
    employee: Optional[EmployeeAttendanceResponse] = None

    class Config:
        from_attributes = True

class MonthlyAttendanceSummary(BaseModel):
    present_count: int
    late_count: int
    half_day_count: int
    absent_count: int
    total_working_hours: float
    records: List[AttendanceResponse]

from datetime import date, datetime
from typing import Optional, List
from pydantic import BaseModel, Field

class LeaveRequestBase(BaseModel):
    leave_type: str = Field(..., description="SICK, CASUAL, ANNUAL, MATERNITY, UNPAID")
    start_date: date
    end_date: date
    reason: str

class LeaveRequestCreate(LeaveRequestBase):
    pass

class LeaveRequestApproval(BaseModel):
    status: str = Field(..., description="APPROVED or REJECTED")

class EmployeeLeaveResponse(BaseModel):
    id: int
    first_name: str
    last_name: str
    employee_id: str
    job_title: str

    class Config:
        from_attributes = True

class LeaveRequestResponse(BaseModel):
    id: int
    employee_id: int
    leave_type: str
    start_date: date
    end_date: date
    reason: str
    status: str
    approved_by: Optional[int] = None
    created_at: datetime
    updated_at: datetime
    employee: Optional[EmployeeLeaveResponse] = None

    class Config:
        from_attributes = True

class LeaveBalance(BaseModel):
    leave_type: str
    allocated: int
    used: float
    remaining: float

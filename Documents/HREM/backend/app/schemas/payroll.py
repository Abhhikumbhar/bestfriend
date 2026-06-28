from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, Field

class PayrollBase(BaseModel):
    employee_id: int
    month: int = Field(..., ge=1, le=12)
    year: int = Field(..., ge=2000)
    basic_salary: float = Field(..., ge=0.0)
    bonus: float = Field(default=0.0, ge=0.0)
    deductions: float = Field(default=0.0, ge=0.0)

class PayrollCreate(BaseModel):
    employee_id: int
    month: int = Field(..., ge=1, le=12)
    year: int = Field(..., ge=2000)
    bonus: Optional[float] = 0.0
    deductions: Optional[float] = 0.0

class PayrollBulkGenerate(BaseModel):
    month: int = Field(..., ge=1, le=12)
    year: int = Field(..., ge=2000)

class PayrollUpdate(BaseModel):
    bonus: Optional[float] = None
    deductions: Optional[float] = None
    status: Optional[str] = None  # PENDING, PAID

class EmployeePayrollResponse(BaseModel):
    id: int
    first_name: str
    last_name: str
    employee_id: str
    job_title: str
    work_email: Optional[str] = None

    class Config:
        from_attributes = True

class PayrollResponse(BaseModel):
    id: int
    employee_id: int
    month: int
    year: int
    basic_salary: float
    bonus: float
    deductions: float
    net_salary: float
    status: str
    payslip_path: Optional[str] = None
    processed_at: Optional[datetime] = None
    employee: Optional[EmployeePayrollResponse] = None

    class Config:
        from_attributes = True

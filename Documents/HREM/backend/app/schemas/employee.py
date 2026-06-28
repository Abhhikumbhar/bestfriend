from datetime import date, datetime
from typing import Optional, List, Dict, Any
from pydantic import BaseModel, EmailStr, Field

class EmployeeBase(BaseModel):
    first_name: str
    last_name: str
    phone: Optional[str] = None
    personal_email: Optional[EmailStr] = None
    work_email: Optional[EmailStr] = None
    job_title: str
    hire_date: date
    status: str = Field(default="ACTIVE", description="ACTIVE, TERMINATED, or ON_LEAVE")
    salary: float = Field(default=0.0, ge=0.0)
    department_id: Optional[int] = None

class EmployeeCreate(EmployeeBase):
    pass

class EmployeeUpdate(BaseModel):
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    phone: Optional[str] = None
    personal_email: Optional[EmailStr] = None
    work_email: Optional[EmailStr] = None
    job_title: Optional[str] = None
    hire_date: Optional[date] = None
    status: Optional[str] = None
    salary: Optional[float] = None
    department_id: Optional[int] = None

class DepartmentSimpleResponse(BaseModel):
    id: int
    name: str
    code: str

    class Config:
        from_attributes = True

class EmployeeResponse(BaseModel):
    id: int
    user_id: Optional[int] = None
    first_name: str
    last_name: str
    employee_id: str
    phone: Optional[str] = None
    personal_email: Optional[EmailStr] = None
    work_email: Optional[EmailStr] = None
    job_title: str
    hire_date: date
    status: str
    salary: float
    profile_picture_url: Optional[str] = None
    documents: Optional[List[Dict[str, Any]]] = []
    is_deleted: bool
    deleted_at: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime
    department: Optional[DepartmentSimpleResponse] = None

    class Config:
        from_attributes = True
        
class EmployeePaginationResponse(BaseModel):
    items: List[EmployeeResponse]
    total: int
    page: int
    pages: int
    size: int

from typing import Optional, List
from pydantic import BaseModel, Field

class DepartmentBase(BaseModel):
    name: str
    code: str = Field(..., description="Unique department code, e.g., DEPT-HR")
    description: Optional[str] = None

class DepartmentCreate(DepartmentBase):
    pass

class DepartmentUpdate(BaseModel):
    name: Optional[str] = None
    code: Optional[str] = None
    description: Optional[str] = None
    manager_id: Optional[int] = None

class EmployeeSimple(BaseModel):
    id: int
    first_name: str
    last_name: str
    employee_id: str
    job_title: str

    class Config:
        from_attributes = True

class DepartmentResponse(BaseModel):
    id: int
    name: str
    code: str
    description: Optional[str] = None
    manager_id: Optional[int] = None
    manager: Optional[EmployeeSimple] = None
    employee_count: int = 0

    class Config:
        from_attributes = True

class DepartmentStats(BaseModel):
    id: int
    name: str
    code: str
    employee_count: int
    total_salary: float
    average_salary: float
    
    class Config:
        from_attributes = True

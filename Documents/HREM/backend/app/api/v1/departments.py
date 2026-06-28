from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.api.deps import get_current_user, RoleChecker
from app.models.user import User
from app.schemas.department import (
    DepartmentCreate,
    DepartmentUpdate,
    DepartmentResponse,
    DepartmentStats
)
from app.services.department import DepartmentService

router = APIRouter()
dept_service = DepartmentService()

admin_or_hr = RoleChecker(["ADMIN", "HR_MANAGER"])

@router.get("/", response_model=List[DepartmentResponse])
async def read_departments(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
) -> Any:
    """Fetch list of all departments with heads and staff counts."""
    results = await dept_service.list_departments(db)
    
    # Format database tuples to schema response
    formatted = []
    for dept, count in results:
        formatted.append({
            "id": dept.id,
            "name": dept.name,
            "code": dept.code,
            "description": dept.description,
            "manager_id": dept.manager_id,
            "manager": {
                "id": dept.manager.id,
                "first_name": dept.manager.first_name,
                "last_name": dept.manager.last_name,
                "employee_id": dept.manager.employee_id,
                "job_title": dept.manager.job_title
            } if dept.manager else None,
            "employee_count": count
        })
    return formatted

@router.post("/", response_model=DepartmentResponse, status_code=status.HTTP_201_CREATED)
async def create_department(
    dept_in: DepartmentCreate,
    current_user: User = Depends(admin_or_hr),
    db: AsyncSession = Depends(get_db)
) -> Any:
    """Create a new department."""
    try:
        dept = await dept_service.create_department(
            db, department_in=dept_in, creator_id=current_user.id
        )
        return {
            "id": dept.id,
            "name": dept.name,
            "code": dept.code,
            "description": dept.description,
            "manager_id": None,
            "manager": None,
            "employee_count": 0
        }
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )

@router.get("/{id}", response_model=DepartmentResponse)
async def read_department(
    id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
) -> Any:
    """Fetch details of a single department."""
    try:
        dept = await dept_service.get_department_by_id(db, id)
        stats = await dept_service.get_stats(db, id)
        return {
            "id": dept.id,
            "name": dept.name,
            "code": dept.code,
            "description": dept.description,
            "manager_id": dept.manager_id,
            "manager": {
                "id": dept.manager.id,
                "first_name": dept.manager.first_name,
                "last_name": dept.manager.last_name,
                "employee_id": dept.manager.employee_id,
                "job_title": dept.manager.job_title
            } if dept.manager else None,
            "employee_count": stats["employee_count"]
        }
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e)
        )

@router.put("/{id}", response_model=DepartmentResponse)
async def update_department(
    id: int,
    dept_in: DepartmentUpdate,
    current_user: User = Depends(admin_or_hr),
    db: AsyncSession = Depends(get_db)
) -> Any:
    """Update department information."""
    try:
        dept = await dept_service.update_department(
            db, id=id, department_in=dept_in, editor_id=current_user.id
        )
        stats = await dept_service.get_stats(db, id)
        return {
            "id": dept.id,
            "name": dept.name,
            "code": dept.code,
            "description": dept.description,
            "manager_id": dept.manager_id,
            "manager": {
                "id": dept.manager.id,
                "first_name": dept.manager.first_name,
                "last_name": dept.manager.last_name,
                "employee_id": dept.manager.employee_id,
                "job_title": dept.manager.job_title
            } if dept.manager else None,
            "employee_count": stats["employee_count"]
        }
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )

@router.delete("/{id}")
async def delete_department(
    id: int,
    current_user: User = Depends(admin_or_hr),
    db: AsyncSession = Depends(get_db)
) -> Any:
    """Delete a department. Unlinks active staff member mappings."""
    try:
        await dept_service.delete_department(db, id=id, deleter_id=current_user.id)
        return {"message": "Department successfully deleted"}
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )

@router.get("/{id}/stats", response_model=DepartmentStats)
async def get_department_stats(
    id: int,
    current_user: User = Depends(admin_or_hr),
    db: AsyncSession = Depends(get_db)
) -> Any:
    """Fetch payroll budget aggregates and stats for a department."""
    try:
        return await dept_service.get_stats(db, id)
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e)
        )

from typing import Any, List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.api.deps import get_current_user, RoleChecker
from app.models.user import User
from app.schemas.leave import (
    LeaveRequestCreate,
    LeaveRequestResponse,
    LeaveRequestApproval,
    LeaveBalance
)
from app.services.leave import LeaveService
from app.services.employee import EmployeeService

router = APIRouter()
leave_service = LeaveService()
employee_service = EmployeeService()

admin_or_hr = RoleChecker(["ADMIN", "HR_MANAGER"])

@router.post("/", response_model=LeaveRequestResponse, status_code=status.HTTP_201_CREATED)
async def create_leave_request(
    leave_in: LeaveRequestCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
) -> Any:
    """Submit a new leave request (Employee)."""
    emp = await employee_service.employee_repo.get_by_user_id(db, current_user.id)
    if not emp:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Employee profile not found or linked to this user account"
        )
    try:
        req = await leave_service.apply_leave(
            db, employee_id=emp.id, leave_in=leave_in.model_dump()
        )
        req.employee = emp
        return req
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )

@router.get("/me", response_model=List[LeaveRequestResponse])
async def read_my_leaves(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
) -> Any:
    """Retrieve leave history logs for the active employee."""
    emp = await employee_service.employee_repo.get_by_user_id(db, current_user.id)
    if not emp:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Employee profile not found or linked to this user account"
        )
    return await leave_service.get_history(db, employee_id=emp.id)

@router.get("/me/balances", response_model=List[LeaveBalance])
async def read_my_balances(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
) -> Any:
    """Retrieve remaining leave allowances by category for the active employee."""
    emp = await employee_service.employee_repo.get_by_user_id(db, current_user.id)
    if not emp:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Employee profile not found or linked to this user account"
        )
    return await leave_service.get_balances(db, employee_id=emp.id)

@router.get("/", response_model=List[LeaveRequestResponse])
async def read_leaves(
    status: Optional[str] = None,
    employee_id: Optional[int] = None,
    current_user: User = Depends(admin_or_hr),
    db: AsyncSession = Depends(get_db)
) -> Any:
    """Retrieve list of all company leave requests (HR/Admin console)."""
    return await leave_service.list_requests(db, status=status, employee_id=employee_id)

@router.post("/{id}/approve-reject", response_model=LeaveRequestResponse)
async def process_leave_request(
    id: int,
    approval_in: LeaveRequestApproval,
    current_user: User = Depends(admin_or_hr),
    db: AsyncSession = Depends(get_db)
) -> Any:
    """Approve or reject a pending leave request (HR/Admin)."""
    try:
        return await leave_service.approve_or_reject_leave(
            db, leave_id=id, status=approval_in.status, approver_id=current_user.id
        )
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )

@router.get("/employee/{id}/balances", response_model=List[LeaveBalance])
async def read_employee_balances(
    id: int,
    current_user: User = Depends(admin_or_hr),
    db: AsyncSession = Depends(get_db)
) -> Any:
    """Retrieve leave allowance summaries for a specific employee (HR/Admin)."""
    # Verify employee exists
    emp = await employee_service.get_employee_by_id(db, id)
    return await leave_service.get_balances(db, employee_id=emp.id)

from datetime import date, datetime
from typing import Any, List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.api.deps import get_current_user, RoleChecker
from app.models.user import User
from app.schemas.attendance import (
    AttendanceResponse,
    MonthlyAttendanceSummary
)
from app.services.attendance import AttendanceService
from app.services.employee import EmployeeService

router = APIRouter()
attendance_service = AttendanceService()
employee_service = EmployeeService()

admin_or_hr = RoleChecker(["ADMIN", "HR_MANAGER"])

@router.post("/check-in", response_model=AttendanceResponse)
async def check_in(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
) -> Any:
    """Clock in for today. Links to the logged-in user's employee record."""
    # Retrieve employee record associated with user
    emp = await employee_service.employee_repo.get_by_user_id(db, current_user.id)
    if not emp:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Employee profile not found or linked to this user account"
        )
    try:
        record = await attendance_service.clock_in(db, employee_id=emp.id)
        # Preload employee details
        record.employee = emp
        return record
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )

@router.post("/check-out", response_model=AttendanceResponse)
async def check_out(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
) -> Any:
    """Clock out for today and calculate daily hours."""
    emp = await employee_service.employee_repo.get_by_user_id(db, current_user.id)
    if not emp:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Employee profile not found or linked to this user account"
        )
    try:
        record = await attendance_service.clock_out(db, employee_id=emp.id)
        record.employee = emp
        return record
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )

@router.get("/me/monthly", response_model=MonthlyAttendanceSummary)
async def read_my_monthly_attendance(
    year: int = Query(..., ge=2000),
    month: int = Query(..., ge=1, le=12),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
) -> Any:
    """Retrieve timesheet summary for the current employee for a specific month."""
    emp = await employee_service.employee_repo.get_by_user_id(db, current_user.id)
    if not emp:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Employee profile not found or linked to this user account"
        )
    return await attendance_service.get_employee_monthly_summary(
        db, employee_id=emp.id, year=year, month=month
    )

@router.get("/employee/{id}/monthly", response_model=MonthlyAttendanceSummary)
async def read_employee_monthly_attendance(
    id: int,
    year: int = Query(..., ge=2000),
    month: int = Query(..., ge=1, le=12),
    current_user: User = Depends(admin_or_hr),
    db: AsyncSession = Depends(get_db)
) -> Any:
    """Retrieve monthly attendance timesheet statistics of a specific employee (HR/Admin)."""
    # Check if employee exists
    emp = await employee_service.get_employee_by_id(db, id)
    return await attendance_service.get_employee_monthly_summary(
        db, employee_id=emp.id, year=year, month=month
    )

@router.get("/daily", response_model=List[AttendanceResponse])
async def read_daily_logs(
    log_date: Optional[date] = None,
    current_user: User = Depends(admin_or_hr),
    db: AsyncSession = Depends(get_db)
) -> Any:
    """Retrieve all logged clock-ins/outs for a specific date (defaults to today)."""
    target_date = log_date or date.today()
    return await attendance_service.get_daily_logs(db, log_date=target_date)

@router.get("/trends/chart-data")
async def read_trends(
    limit: int = Query(7, ge=1, le=30),
    current_user: User = Depends(admin_or_hr),
    db: AsyncSession = Depends(get_db)
) -> Any:
    """Fetch attendance stats over recent days for trends dashboard charts."""
    return await attendance_service.get_trends(db, limit=limit)

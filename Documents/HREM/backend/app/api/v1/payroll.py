from typing import Any, List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.api.deps import get_current_user, RoleChecker
from app.models.user import User
from app.schemas.payroll import (
    PayrollCreate,
    PayrollBulkGenerate,
    PayrollUpdate,
    PayrollResponse
)
from app.services.payroll import PayrollService
from app.services.employee import EmployeeService

router = APIRouter()
payroll_service = PayrollService()
employee_service = EmployeeService()

admin_or_hr = RoleChecker(["ADMIN", "HR_MANAGER"])

@router.get("/", response_model=List[PayrollResponse])
async def read_payrolls(
    month: Optional[int] = Query(None, ge=1, le=12),
    year: Optional[int] = Query(None, ge=2000),
    status: Optional[str] = None,
    current_user: User = Depends(admin_or_hr),
    db: AsyncSession = Depends(get_db)
) -> Any:
    """Fetch all salary slips, filterable by date and payment status (HR/Admin)."""
    return await payroll_service.list_payrolls(db, month=month, year=year, status=status)

@router.get("/stats")
async def read_payroll_stats(
    month: int = Query(..., ge=1, le=12),
    year: int = Query(..., ge=2000),
    current_user: User = Depends(admin_or_hr),
    db: AsyncSession = Depends(get_db)
) -> Any:
    """Retrieve billing stats and total salary expenditure metrics for a cycle."""
    return await payroll_service.get_stats(db, month=month, year=year)

@router.get("/history/me", response_model=List[PayrollResponse])
async def read_my_payroll_history(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
) -> Any:
    """Retrieve personal payslip records list for the logged-in employee."""
    emp = await employee_service.employee_repo.get_by_user_id(db, current_user.id)
    if not emp:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Employee profile not found or linked to this user account"
        )
    return await payroll_service.get_history(db, employee_id=emp.id)

@router.get("/history/employee/{id}", response_model=List[PayrollResponse])
async def read_employee_payroll_history(
    id: int,
    current_user: User = Depends(admin_or_hr),
    db: AsyncSession = Depends(get_db)
) -> Any:
    """Retrieve historical payslip details of a specific employee (HR/Admin)."""
    # Verify employee exists
    emp = await employee_service.get_employee_by_id(db, id)
    return await payroll_service.get_history(db, employee_id=emp.id)

@router.post("/", response_model=PayrollResponse, status_code=status.HTTP_201_CREATED)
async def generate_salary_slip(
    payroll_in: PayrollCreate,
    current_user: User = Depends(admin_or_hr),
    db: AsyncSession = Depends(get_db)
) -> Any:
    """Generate a single employee payroll slip and PDF document (HR/Admin)."""
    try:
        payroll = await payroll_service.generate_payroll(
            db,
            employee_id=payroll_in.employee_id,
            month=payroll_in.month,
            year=payroll_in.year,
            bonus=payroll_in.bonus or 0.0,
            deductions=payroll_in.deductions or 0.0,
            processor_id=current_user.id
        )
        return payroll
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )

@router.post("/bulk-generate")
async def bulk_generate_salary_slips(
    bulk_in: PayrollBulkGenerate,
    current_user: User = Depends(admin_or_hr),
    db: AsyncSession = Depends(get_db)
) -> Any:
    """Bulk run payroll generation for all active employees (HR/Admin)."""
    count = await payroll_service.bulk_generate_payroll(
        db, month=bulk_in.month, year=bulk_in.year, processor_id=current_user.id
    )
    return {"message": f"Successfully processed payroll runs for {count} employees."}

@router.post("/{id}/pay", response_model=PayrollResponse)
async def process_salary_payment(
    id: int,
    current_user: User = Depends(admin_or_hr),
    db: AsyncSession = Depends(get_db)
) -> Any:
    """Mark a salary slip status as PAID (HR/Admin)."""
    try:
        return await payroll_service.pay_salary(db, payroll_id=id, processor_id=current_user.id)
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )

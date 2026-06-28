import csv
import io
from datetime import date
from typing import Any, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Query
from fastapi.responses import StreamingResponse
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.api.deps import RoleChecker
from app.services.employee import EmployeeService
from app.services.attendance import AttendanceService
from app.services.leave import LeaveService
from app.services.payroll import PayrollService
from app.services.department import DepartmentService

router = APIRouter()
employee_service = EmployeeService()
attendance_service = AttendanceService()
leave_service = LeaveService()
payroll_service = PayrollService()
dept_service = DepartmentService()

admin_or_hr = RoleChecker(["ADMIN", "HR_MANAGER"])

@router.get("/employees/export")
async def export_employees(
    current_user: Any = Depends(admin_or_hr),
    db: AsyncSession = Depends(get_db)
) -> StreamingResponse:
    """Export all employee records as a CSV sheet."""
    employees, _ = await employee_service.list_employees(db, size=1000) # Fetch up to 1000
    
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow([
        "Employee ID", "First Name", "Last Name", "Work Email", "Personal Email",
        "Phone", "Job Title", "Department", "Hire Date", "Status", "Salary ($)"
    ])
    
    for emp in employees:
        writer.writerow([
            emp.employee_id, emp.first_name, emp.last_name, emp.work_email or "", emp.personal_email or "",
            emp.phone or "", emp.job_title, emp.department.name if emp.department else "Unassigned",
            emp.hire_date.isoformat(), emp.status, emp.salary
        ])
        
    output.seek(0)
    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=employees_report.csv"}
    )

@router.get("/attendance/export")
async def export_attendance(
    log_date: Optional[date] = None,
    current_user: Any = Depends(admin_or_hr),
    db: AsyncSession = Depends(get_db)
) -> StreamingResponse:
    """Export attendance clock-in sheets for a day as a CSV sheet."""
    target_date = log_date or date.today()
    records = await attendance_service.get_daily_logs(db, log_date=target_date)
    
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["Date", "Employee ID", "Name", "Job Title", "Clock In", "Clock Out", "Working Hours", "Status"])
    
    for r in records:
        emp_name = f"{r.employee.first_name} {r.employee.last_name}" if r.employee else "Unknown"
        title = r.employee.job_title if r.employee else "Unknown"
        emp_code = r.employee.employee_id if r.employee else "Unknown"
        writer.writerow([
            r.date.isoformat(), emp_code, emp_name, title,
            r.check_in.isoformat() if r.check_in else "",
            r.check_out.isoformat() if r.check_out else "",
            r.working_hours, r.status
        ])
        
    output.seek(0)
    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": f"attachment; filename=attendance_report_{target_date.isoformat()}.csv"}
    )

@router.get("/leaves/export")
async def export_leaves(
    status: Optional[str] = None,
    current_user: Any = Depends(admin_or_hr),
    db: AsyncSession = Depends(get_db)
) -> StreamingResponse:
    """Export leave requests records as a CSV sheet."""
    records = await leave_service.list_requests(db, status=status)
    
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["Request ID", "Employee ID", "Employee Name", "Leave Type", "Start Date", "End Date", "Duration (Days)", "Reason", "Status"])
    
    for r in records:
        emp_name = f"{r.employee.first_name} {r.employee.last_name}" if r.employee else "Unknown"
        emp_code = r.employee.employee_id if r.employee else "Unknown"
        duration = (r.end_date - r.start_date).days + 1
        writer.writerow([
            r.id, emp_code, emp_name, r.leave_type, r.start_date.isoformat(),
            r.end_date.isoformat(), duration, r.reason, r.status
        ])
        
    output.seek(0)
    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=leaves_report.csv"}
    )

@router.get("/payroll/export")
async def export_payroll(
    month: int = Query(..., ge=1, le=12),
    year: int = Query(..., ge=2000),
    current_user: Any = Depends(admin_or_hr),
    db: AsyncSession = Depends(get_db)
) -> StreamingResponse:
    """Export payroll salary slips as a CSV spreadsheet."""
    records = await payroll_service.list_payrolls(db, month=month, year=year)
    
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["Payroll ID", "Employee ID", "Name", "Month/Year", "Basic Salary", "Bonus", "Deductions", "Net Salary Paid", "Payment Status"])
    
    for r in records:
        emp_name = f"{r.employee.first_name} {r.employee.last_name}" if r.employee else "Unknown"
        emp_code = r.employee.employee_id if r.employee else "Unknown"
        writer.writerow([
            r.id, emp_code, emp_name, f"{r.month:02d}/{r.year}",
            r.basic_salary, r.bonus, r.deductions, r.net_salary, r.status
        ])
        
    output.seek(0)
    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": f"attachment; filename=payroll_report_{month:02d}_{year}.csv"}
    )

@router.get("/departments/export")
async def export_departments(
    current_user: Any = Depends(admin_or_hr),
    db: AsyncSession = Depends(get_db)
) -> StreamingResponse:
    """Export department stats list as a CSV sheet."""
    results = await dept_service.list_departments(db)
    
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["Department Name", "Code", "Description", "Manager", "Active Staff Headcount"])
    
    for dept, count in results:
        mgr = f"{dept.manager.first_name} {dept.manager.last_name}" if dept.manager else "No Manager Assigned"
        writer.writerow([
            dept.name, dept.code, dept.description or "", mgr, count
        ])
        
    output.seek(0)
    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=departments_report.csv"}
    )

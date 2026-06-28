from datetime import date, datetime
from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from app.core.database import get_db
from app.api.deps import get_current_user, RoleChecker
from app.models.user import User
from app.models.employee import Employee
from app.models.department import Department
from app.models.attendance import Attendance
from app.models.leave import LeaveRequest
from app.models.payroll import Payroll
from app.repositories.audit import AuditLogRepository
from app.services.employee import EmployeeService
from app.services.attendance import AttendanceService
from app.services.payroll import PayrollService
from app.services.department import DepartmentService

router = APIRouter()
employee_service = EmployeeService()
attendance_service = AttendanceService()
payroll_service = PayrollService()
dept_service = DepartmentService()
audit_repo = AuditLogRepository()

admin_or_hr = RoleChecker(["ADMIN", "HR_MANAGER"])

@router.get("/metrics")
async def get_dashboard_metrics(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
) -> Any:
    """Compile aggregated KPI counters, charts datasets and activity log summaries."""
    # Employee Stats
    emp_stats = await employee_service.get_dashboard_stats(db)
    total_employees = emp_stats["total_employees"]

    # Departments Count
    dept_count_q = select(func.count(Department.id))
    dept_count = (await db.execute(dept_count_q)).scalar() or 0

    # Today's Clockings
    today = date.today()
    attendance_records = await attendance_service.get_daily_logs(db, log_date=today)
    active_attendance = len([r for r in attendance_records if r.status in ["PRESENT", "LATE", "HALF_DAY"]])
    attendance_rate = (active_attendance / total_employees * 100) if total_employees > 0 else 0

    # Pending Leave requests
    pending_leaves_q = select(func.count(LeaveRequest.id)).filter(LeaveRequest.status == "PENDING")
    pending_leaves = (await db.execute(pending_leaves_q)).scalar() or 0

    # Current month payroll total costs
    now = datetime.now()
    payroll_stats = await payroll_service.get_stats(db, month=now.month, year=now.year)
    payroll_expense = payroll_stats["total_net_salary"]

    # Recent Audit Log Activity Feed
    audit_logs, _ = await audit_repo.get_logs(db, size=10)
    activity_feed = []
    for log in audit_logs:
        activity_feed.append({
            "id": log.id,
            "user": log.user.email if log.user else "System",
            "action": log.action,
            "details": log.details or "",
            "timestamp": log.created_at.isoformat()
        })

    # Department distribution dataset
    dept_list = await dept_service.list_departments(db)
    dept_distribution = []
    for dept, count in dept_list:
        dept_distribution.append({
            "name": dept.name,
            "code": dept.code,
            "value": count
        })

    # Weekly Attendance Trend
    attendance_trends = await attendance_service.get_trends(db, limit=7)

    # Monthly Payroll Trend
    payroll_trends = []
    # Dynamic computation of last 4 months expenses
    # For a simple robust demo, return recent months
    months_to_fetch = [(now.month - i, now.year) if now.month - i > 0 else (12 + (now.month - i), now.year - 1) for i in range(4)]
    months_to_fetch.reverse()
    
    for m, y in months_to_fetch:
        p_stat = await payroll_service.get_stats(db, month=m, year=y)
        month_label = date(y, m, 1).strftime("%b %Y")
        payroll_trends.append({
            "month": month_label,
            "expense": p_stat["total_net_salary"]
        })

    return {
        "kpis": {
            "total_employees": total_employees,
            "active_employees": emp_stats["active"],
            "on_leave_employees": emp_stats["on_leave"],
            "departments_count": dept_count,
            "today_attendance_count": active_attendance,
            "today_attendance_rate": round(attendance_rate, 1),
            "pending_leaves_count": pending_leaves,
            "monthly_payroll_expense": payroll_expense
        },
        "charts": {
            "department_distribution": dept_distribution,
            "attendance_trends": attendance_trends,
            "payroll_trends": payroll_trends
        },
        "activity_feed": activity_feed
    }

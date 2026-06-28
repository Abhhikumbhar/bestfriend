from fastapi import APIRouter
from app.api.v1.auth import router as auth_router
from app.api.v1.employees import router as employees_router
from app.api.v1.departments import router as departments_router
from app.api.v1.attendance import router as attendance_router
from app.api.v1.leaves import router as leaves_router
from app.api.v1.payroll import router as payroll_router
from app.api.v1.reports import router as reports_router
from app.api.v1.notifications import router as notifications_router
from app.api.v1.dashboard import router as dashboard_router
from app.api.v1.users import router as users_router

api_router = APIRouter()

api_router.include_router(auth_router, prefix="/auth", tags=["Authentication"])
api_router.include_router(employees_router, prefix="/employees", tags=["Employees Module"])
api_router.include_router(departments_router, prefix="/departments", tags=["Departments Module"])
api_router.include_router(attendance_router, prefix="/attendance", tags=["Attendance Module"])
api_router.include_router(leaves_router, prefix="/leaves", tags=["Leaves Module"])
api_router.include_router(payroll_router, prefix="/payroll", tags=["Payroll Module"])
api_router.include_router(reports_router, prefix="/reports", tags=["Reports & Exports"])
api_router.include_router(notifications_router, prefix="/notifications", tags=["Notifications Panel"])
api_router.include_router(dashboard_router, prefix="/dashboard", tags=["Dashboard Analytics"])
api_router.include_router(users_router, prefix="/users", tags=["Users Panel"])

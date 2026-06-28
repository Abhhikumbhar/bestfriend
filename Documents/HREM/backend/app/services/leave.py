from datetime import date, datetime
from typing import List, Optional
from sqlalchemy import select, and_, or_
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.leave import LeaveRequest
from app.models.employee import Employee
from app.models.notification import Notification
from app.repositories.leave import LeaveRepository
from app.repositories.audit import AuditLogRepository

class LeaveService:
    def __init__(self):
        self.leave_repo = LeaveRepository()
        self.audit_repo = AuditLogRepository()

    async def apply_leave(
        self, db: AsyncSession, *, employee_id: int, leave_in: dict
    ) -> LeaveRequest:
        """Submit a leave request, checking dates, balances, and overlapping requests."""
        start_date = leave_in["start_date"]
        end_date = leave_in["end_date"]
        leave_type = leave_in["leave_type"]

        if start_date > end_date:
            raise ValueError("Start date must be on or before end date")
            
        if start_date < date.today():
            raise ValueError("Cannot apply leave for past dates")

        duration = (end_date - start_date).days + 1

        # Check balance (except for UNPAID which is technically unlimited)
        if leave_type != "UNPAID":
            balances = await self.leave_repo.calculate_leave_balances(db, employee_id)
            match_bal = next((b for b in balances if b["leave_type"] == leave_type), None)
            if not match_bal or match_bal["remaining"] < duration:
                raise ValueError(
                    f"Insufficient leave balance for {leave_type}. "
                    f"Requested: {duration} days, Available: {match_bal['remaining'] if match_bal else 0} days"
                )

        # Check for overlapping requests
        overlap_q = select(LeaveRequest).filter(
            LeaveRequest.employee_id == employee_id,
            LeaveRequest.status.in_(["PENDING", "APPROVED"]),
            or_(
                and_(LeaveRequest.start_date <= start_date, LeaveRequest.end_date >= start_date),
                and_(LeaveRequest.start_date <= end_date, LeaveRequest.end_date >= end_date),
                and_(LeaveRequest.start_date >= start_date, LeaveRequest.end_date <= end_date)
            )
        )
        res = await db.execute(overlap_q)
        if res.scalars().first():
            raise ValueError("Overlapping leave request already exists for this period")

        db_req = LeaveRequest(
            employee_id=employee_id,
            leave_type=leave_type,
            start_date=start_date,
            end_date=end_date,
            reason=leave_in["reason"],
            status="PENDING"
        )
        created = await self.leave_repo.create(db, db_obj=db_req)
        return created

    async def approve_or_reject_leave(
        self, db: AsyncSession, *, leave_id: int, status: str, approver_id: int
    ) -> LeaveRequest:
        """Approve or reject a pending leave request, updating employee work status if needed."""
        req = await self.leave_repo.get_by_id_with_relations(db, leave_id)
        if not req:
            raise ValueError("Leave request not found")
        if req.status != "PENDING":
            raise ValueError("Leave request already processed")
        if status not in ["APPROVED", "REJECTED"]:
            raise ValueError("Invalid approval status")

        req.status = status
        req.approved_by = approver_id
        db.add(req)

        # If approved, check if we need to set employee status to ON_LEAVE today
        if status == "APPROVED":
            today = date.today()
            if req.start_date <= today <= req.end_date:
                # Update employee status to ON_LEAVE
                emp_q = select(Employee).filter(Employee.id == req.employee_id)
                emp = (await db.execute(emp_q)).scalars().first()
                if emp:
                    emp.status = "ON_LEAVE"
                    db.add(emp)

        # Send alert notification to the employee user
        if req.employee and req.employee.user_id:
            notif = Notification(
                user_id=req.employee.user_id,
                title=f"Leave Request {status.capitalize()}",
                message=f"Your request for {req.leave_type} leave from {req.start_date} to {req.end_date} was {status.lower()}."
            )
            db.add(notif)

        await db.commit()
        await db.refresh(req)

        # Log audit trail
        await self.audit_repo.log_activity(
            db,
            user_id=approver_id,
            action=f"PROCESS_LEAVE_{status}",
            details=f"Processed leave request ID {leave_id} for Employee ID {req.employee_id}"
        )
        return req

    async def get_balances(self, db: AsyncSession, *, employee_id: int) -> List[dict]:
        """Fetch leave balance summaries for an employee."""
        return await self.leave_repo.calculate_leave_balances(db, employee_id)

    async def get_history(self, db: AsyncSession, *, employee_id: int) -> List[LeaveRequest]:
        """Fetch leave request history list for an employee."""
        return await self.leave_repo.get_employee_leave_history(db, employee_id)

    async def list_requests(
        self, db: AsyncSession, *, status: Optional[str] = None, employee_id: Optional[int] = None
    ) -> List[LeaveRequest]:
        """Fetch all leave requests filterable by status or employee."""
        return await self.leave_repo.get_all_with_filters(db, status=status, employee_id=employee_id)

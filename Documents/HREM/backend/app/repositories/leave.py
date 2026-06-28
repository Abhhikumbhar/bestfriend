from datetime import date
from typing import List, Optional
from sqlalchemy import select, and_
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload
from app.repositories.base import BaseRepository
from app.models.leave import LeaveRequest
from app.models.employee import Employee

class LeaveRepository(BaseRepository[LeaveRequest]):
    def __init__(self):
        super().__init__(LeaveRequest)

    async def get_by_id_with_relations(self, db: AsyncSession, id: int) -> Optional[LeaveRequest]:
        """Fetch leave request detail with employee information."""
        result = await db.execute(
            select(self.model)
            .options(selectinload(self.model.employee))
            .filter(self.model.id == id)
        )
        return result.scalars().first()

    async def get_employee_leave_history(self, db: AsyncSession, employee_id: int) -> List[LeaveRequest]:
        """Fetch all historical leave requests of an employee."""
        result = await db.execute(
            select(self.model)
            .filter(self.model.employee_id == employee_id)
            .order_by(self.model.created_at.desc())
        )
        return list(result.scalars().all())

    async def get_all_with_filters(
        self, db: AsyncSession, *, status: Optional[str] = None, employee_id: Optional[int] = None
    ) -> List[LeaveRequest]:
        """Fetch all leave requests filterable by status and employee."""
        query = select(self.model).options(selectinload(self.model.employee)).order_by(self.model.created_at.desc())

        if status:
            query = query.filter(self.model.status == status)
        if employee_id is not None:
            query = query.filter(self.model.employee_id == employee_id)

        result = await db.execute(query)
        return list(result.scalars().all())

    async def calculate_leave_balances(self, db: AsyncSession, employee_id: int) -> List[dict]:
        """Calculate allocations, used days and remaining balances by leave type."""
        # Standard allocations
        allocations = {
            "SICK": 12,
            "CASUAL": 10,
            "ANNUAL": 15,
            "MATERNITY": 90,
            "UNPAID": 180
        }
        
        # Fetch all approved leave requests
        query = select(self.model).filter(
            self.model.employee_id == employee_id,
            self.model.status == "APPROVED"
        )
        result = await db.execute(query)
        requests = result.scalars().all()

        used = {k: 0.0 for k in allocations.keys()}
        for req in requests:
            duration = (req.end_date - req.start_date).days + 1
            if req.leave_type in used:
                used[req.leave_type] += float(duration)
            else:
                used[req.leave_type] = float(duration)

        balances = []
        for l_type, limit in allocations.items():
            u_days = used.get(l_type, 0.0)
            balances.append({
                "leave_type": l_type,
                "allocated": limit,
                "used": u_days,
                "remaining": max(0.0, float(limit) - u_days)
            })

        return balances

from datetime import date, datetime
from typing import List, Optional
from sqlalchemy import select, and_, func
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload
from app.repositories.base import BaseRepository
from app.models.attendance import Attendance
from app.models.employee import Employee

class AttendanceRepository(BaseRepository[Attendance]):
    def __init__(self):
        super().__init__(Attendance)

    async def get_by_employee_and_date(
        self, db: AsyncSession, employee_id: int, log_date: date
    ) -> Optional[Attendance]:
        """Fetch attendance for a specific employee and date."""
        result = await db.execute(
            select(self.model)
            .filter(self.model.employee_id == employee_id, self.model.date == log_date)
        )
        return result.scalars().first()

    async def get_employee_monthly_records(
        self, db: AsyncSession, employee_id: int, year: int, month: int
    ) -> List[Attendance]:
        """Fetch all attendance records for an employee for a specific month and year."""
        start_date = date(year, month, 1)
        # Handle December wraparound
        if month == 12:
            end_date = date(year + 1, 1, 1)
        else:
            end_date = date(year, month + 1, 1)

        result = await db.execute(
            select(self.model)
            .filter(
                self.model.employee_id == employee_id,
                self.model.date >= start_date,
                self.model.date < end_date
            )
            .order_by(self.model.date.asc())
        )
        return list(result.scalars().all())

    async def get_all_for_date(self, db: AsyncSession, log_date: date) -> List[Attendance]:
        """Fetch attendance records for all employees on a specific date."""
        result = await db.execute(
            select(self.model)
            .options(selectinload(self.model.employee))
            .filter(self.model.date == log_date)
        )
        return list(result.scalars().all())

    async def get_attendance_trends(self, db: AsyncSession, limit: int = 7) -> List[dict]:
        """Fetch recent attendance rates (last N days) for trend charts."""
        # Query distinct recent dates having attendance logs
        dates_q = select(self.model.date).distinct().order_by(self.model.date.desc()).limit(limit)
        dates_res = await db.execute(dates_q)
        recent_dates = list(dates_res.scalars().all())
        recent_dates.reverse()

        trends = []
        for d in recent_dates:
            present_q = select(func.count(self.model.id)).filter(
                self.model.date == d,
                self.model.status.in_(["PRESENT", "LATE", "HALF_DAY"])
            )
            late_q = select(func.count(self.model.id)).filter(
                self.model.date == d,
                self.model.status == "LATE"
            )
            absent_q = select(func.count(self.model.id)).filter(
                self.model.date == d,
                self.model.status == "ABSENT"
            )

            present = (await db.execute(present_q)).scalar() or 0
            late = (await db.execute(late_q)).scalar() or 0
            absent = (await db.execute(absent_q)).scalar() or 0

            trends.append({
                "date": d.isoformat(),
                "present": present,
                "late": late,
                "absent": absent
            })
        return trends

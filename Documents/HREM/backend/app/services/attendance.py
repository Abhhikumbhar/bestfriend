from datetime import date, datetime, timezone, time
from typing import List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.attendance import Attendance
from app.models.employee import Employee
from app.repositories.attendance import AttendanceRepository
from app.repositories.audit import AuditLogRepository

class AttendanceService:
    def __init__(self):
        self.attendance_repo = AttendanceRepository()
        self.audit_repo = AuditLogRepository()

    async def clock_in(self, db: AsyncSession, *, employee_id: int) -> Attendance:
        """Create a check-in record for today. Marks LATE if arrival is after 09:15:00."""
        today = date.today()
        now = datetime.now()

        # Check if record already exists for today
        existing = await self.attendance_repo.get_by_employee_and_date(db, employee_id, today)
        if existing:
            raise ValueError("Already checked in today")

        # Determine late-entry status (e.g. grace period ends at 9:15 AM)
        late_cutoff = datetime.combine(today, time(9, 15, 0))
        status = "PRESENT"
        if now > late_cutoff:
            status = "LATE"

        db_attendance = Attendance(
            employee_id=employee_id,
            date=today,
            check_in=now,
            status=status
        )
        created = await self.attendance_repo.create(db, db_obj=db_attendance)
        return created

    async def clock_out(self, db: AsyncSession, *, employee_id: int) -> Attendance:
        """Record check-out for today, compute hours, flag HALF_DAY if work duration < 4 hours."""
        today = date.today()
        now = datetime.now()

        # Fetch today's log
        record = await self.attendance_repo.get_by_employee_and_date(db, employee_id, today)
        if not record:
            raise ValueError("No clock-in record found for today. Please clock in first.")
        if record.check_out:
            raise ValueError("Already clocked out today")

        record.check_out = now
        
        # Calculate working hours
        if record.check_in:
            duration = now - record.check_in
            working_hours = duration.total_seconds() / 3600.0
            record.working_hours = round(working_hours, 2)
            
            # If worked less than 4 hours, mark as Half Day
            if working_hours < 4.0:
                record.status = "HALF_DAY"

        db.add(record)
        await db.commit()
        await db.refresh(record)
        return record

    async def get_employee_monthly_summary(
        self, db: AsyncSession, *, employee_id: int, year: int, month: int
    ) -> dict:
        """Collate monthly timesheet and clocking analytics for an employee."""
        records = await self.attendance_repo.get_employee_monthly_records(db, employee_id, year, month)
        
        present = 0
        late = 0
        half_day = 0
        absent = 0
        total_hours = 0.0

        for r in records:
            total_hours += r.working_hours
            if r.status == "PRESENT":
                present += 1
            elif r.status == "LATE":
                late += 1
            elif r.status == "HALF_DAY":
                half_day += 1
            elif r.status == "ABSENT":
                absent += 1

        return {
            "present_count": present,
            "late_count": late,
            "half_day_count": half_day,
            "absent_count": absent,
            "total_working_hours": round(total_hours, 2),
            "records": records
        }

    async def get_daily_logs(self, db: AsyncSession, *, log_date: date) -> List[Attendance]:
        """Fetch all clocking logs for a specific calendar date (HR/Admin board)."""
        return await self.attendance_repo.get_all_for_date(db, log_date)

    async def get_trends(self, db: AsyncSession, *, limit: int = 7) -> List[dict]:
        """Fetch active daily attendance trends for charts."""
        return await self.attendance_repo.get_attendance_trends(db, limit)

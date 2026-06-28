from typing import List, Optional, Tuple
from sqlalchemy import select, and_, func
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload
from app.repositories.base import BaseRepository
from app.models.payroll import Payroll

class PayrollRepository(BaseRepository[Payroll]):
    def __init__(self):
        super().__init__(Payroll)

    async def get_by_employee_month_year(
        self, db: AsyncSession, employee_id: int, month: int, year: int
    ) -> Optional[Payroll]:
        """Fetch payroll details of an employee for a specific month and year."""
        result = await db.execute(
            select(self.model)
            .filter(
                self.model.employee_id == employee_id,
                self.model.month == month,
                self.model.year == year
            )
        )
        return result.scalars().first()

    async def get_employee_payroll_history(self, db: AsyncSession, employee_id: int) -> List[Payroll]:
        """Fetch historical pay slips of an employee."""
        result = await db.execute(
            select(self.model)
            .filter(self.model.employee_id == employee_id)
            .order_by(self.model.year.desc(), self.model.month.desc())
        )
        return list(result.scalars().all())

    async def get_all_with_filters(
        self, db: AsyncSession, *, month: Optional[int] = None, year: Optional[int] = None, status: Optional[str] = None
    ) -> List[Payroll]:
        """Fetch all corporate payroll logs filterable by time and paid status."""
        query = select(self.model).options(selectinload(self.model.employee)).order_by(self.model.year.desc(), self.model.month.desc())

        if month is not None:
            query = query.filter(self.model.month == month)
        if year is not None:
            query = query.filter(self.model.year == year)
        if status:
            query = query.filter(self.model.status == status)

        result = await db.execute(query)
        return list(result.scalars().all())

    async def get_monthly_expense_stats(self, db: AsyncSession, month: int, year: int) -> dict:
        """Fetch total net salary expenditure and paid summaries for a billing cycle."""
        stats_q = select(
            func.sum(self.model.net_salary).label("total_net"),
            func.sum(self.model.basic_salary).label("total_basic"),
            func.sum(self.model.bonus).label("total_bonus"),
            func.sum(self.model.deductions).label("total_deductions"),
            func.count(self.model.id).label("count")
        ).filter(
            self.model.month == month,
            self.model.year == year
        )
        
        res = await db.execute(stats_q)
        stats = res.first()

        return {
            "total_net_salary": float(stats.total_net) if stats and stats.total_net else 0.0,
            "total_basic_salary": float(stats.total_basic) if stats and stats.total_basic else 0.0,
            "total_bonus": float(stats.total_bonus) if stats and stats.total_bonus else 0.0,
            "total_deductions": float(stats.total_deductions) if stats and stats.total_deductions else 0.0,
            "payroll_count": stats.count if stats and stats.count else 0
        }

from typing import List, Optional, Tuple
from sqlalchemy import select, func, and_
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload
from app.repositories.base import BaseRepository
from app.models.department import Department
from app.models.employee import Employee

class DepartmentRepository(BaseRepository[Department]):
    def __init__(self):
        super().__init__(Department)

    async def get_by_id_with_relations(self, db: AsyncSession, id: int) -> Optional[Department]:
        """Fetch department with manager preloaded."""
        result = await db.execute(
            select(self.model)
            .options(selectinload(self.model.manager))
            .filter(self.model.id == id)
        )
        return result.scalars().first()

    async def get_by_code(self, db: AsyncSession, code: str) -> Optional[Department]:
        """Fetch department by unique code."""
        result = await db.execute(select(self.model).filter(self.model.code == code))
        return result.scalars().first()

    async def get_all_with_counts(self, db: AsyncSession) -> List[Tuple[Department, int]]:
        """Fetch all departments and dynamically compute the active employee count for each."""
        # Query departments preloading managers
        query = select(self.model).options(selectinload(self.model.manager))
        departments_res = await db.execute(query)
        departments = departments_res.scalars().all()

        results = []
        for dept in departments:
            # Count active, non-deleted employees in department
            count_q = select(func.count(Employee.id)).filter(
                Employee.department_id == dept.id,
                Employee.is_deleted == False
            )
            count_res = await db.execute(count_q)
            emp_count = count_res.scalar() or 0
            results.append((dept, emp_count))
            
        return results

    async def get_department_stats(self, db: AsyncSession, department_id: int) -> Optional[dict]:
        """Generate department payroll cost and employee count analytics."""
        dept = await self.get(db, department_id)
        if not dept:
            return None

        # Fetch active employee statistics
        stats_q = select(
            func.count(Employee.id).label("count"),
            func.sum(Employee.salary).label("total_salary"),
            func.avg(Employee.salary).label("avg_salary")
        ).filter(
            Employee.department_id == department_id,
            Employee.is_deleted == False
        )
        
        stats_res = await db.execute(stats_q)
        stats = stats_res.first()
        
        count = stats.count if stats and stats.count else 0
        total_salary = stats.total_salary if stats and stats.total_salary else 0.0
        avg_salary = stats.avg_salary if stats and stats.avg_salary else 0.0

        return {
            "id": dept.id,
            "name": dept.name,
            "code": dept.code,
            "employee_count": count,
            "total_salary": float(total_salary),
            "average_salary": float(avg_salary)
        }

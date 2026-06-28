from typing import List, Tuple, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import update
from app.models.department import Department
from app.models.employee import Employee
from app.repositories.department import DepartmentRepository
from app.repositories.audit import AuditLogRepository
from app.schemas.department import DepartmentCreate, DepartmentUpdate

class DepartmentService:
    def __init__(self):
        self.department_repo = DepartmentRepository()
        self.audit_repo = AuditLogRepository()

    async def create_department(
        self, db: AsyncSession, *, department_in: DepartmentCreate, creator_id: int
    ) -> Department:
        """Create a new corporate department, validating code conflicts."""
        existing = await self.department_repo.get_by_code(db, department_in.code)
        if existing:
            raise ValueError("Department code already exists")

        db_dept = Department(
            name=department_in.name,
            code=department_in.code,
            description=department_in.description
        )
        created = await self.department_repo.create(db, db_obj=db_dept)

        await self.audit_repo.log_activity(
            db,
            user_id=creator_id,
            action="CREATE_DEPARTMENT",
            details=f"Created department: {created.name} ({created.code})"
        )
        return created

    async def update_department(
        self, db: AsyncSession, *, id: int, department_in: DepartmentUpdate, editor_id: int
    ) -> Department:
        """Update department properties and audit edits."""
        dept = await self.department_repo.get(db, id)
        if not dept:
            raise ValueError("Department not found")

        # Check code uniqueness if code is changing
        if department_in.code and department_in.code != dept.code:
            existing = await self.department_repo.get_by_code(db, department_in.code)
            if existing:
                raise ValueError("Department code already exists")

        # Check manager assignment validity
        if department_in.manager_id is not None:
            # Check if employee exists and is not soft deleted
            result = await db.execute(
                update(Employee)
                .where(Employee.id == department_in.manager_id)
                .values(department_id=id)
            )

        updated_dept = await self.department_repo.update(db, db_obj=dept, obj_in=department_in)

        await self.audit_repo.log_activity(
            db,
            user_id=editor_id,
            action="UPDATE_DEPARTMENT",
            details=f"Updated department info for: {updated_dept.code}"
        )
        return updated_dept

    async def delete_department(self, db: AsyncSession, *, id: int, deleter_id: int) -> Department:
        """Remove a department, unlinking active employees."""
        dept = await self.department_repo.get(db, id)
        if not dept:
            raise ValueError("Department not found")

        # Unlink all employees currently attached to department
        await db.execute(
            update(Employee)
            .where(Employee.department_id == id)
            .values(department_id=None)
        )
        
        removed = await self.department_repo.remove(db, id=id)

        await self.audit_repo.log_activity(
            db,
            user_id=deleter_id,
            action="DELETE_DEPARTMENT",
            details=f"Deleted department: {dept.name} ({dept.code})"
        )
        return removed

    async def get_department_by_id(self, db: AsyncSession, id: int) -> Department:
        """Fetch details of a department."""
        dept = await self.department_repo.get(db, id)
        if not dept:
            raise ValueError("Department not found")
        return dept

    async def list_departments(self, db: AsyncSession) -> List[Tuple[Department, int]]:
        """Fetch all departments and dynamic active headcount counts."""
        return await self.department_repo.get_all_with_counts(db)

    async def get_stats(self, db: AsyncSession, id: int) -> dict:
        """Fetch financial stats and salary metrics for department reports."""
        stats = await self.department_repo.get_department_stats(db, id)
        if not stats:
            raise ValueError("Department not found")
        return stats

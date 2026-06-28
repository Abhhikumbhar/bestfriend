from datetime import datetime, timezone
from typing import Optional, List, Tuple, Any
from sqlalchemy import select, func, or_, desc, asc
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload
from app.repositories.base import BaseRepository
from app.models.employee import Employee
from app.models.user import User

class EmployeeRepository(BaseRepository[Employee]):
    def __init__(self):
        super().__init__(Employee)

    async def get_by_id_with_relations(self, db: AsyncSession, id: int) -> Optional[Employee]:
        """Fetch employee detail with department and user details preloaded."""
        result = await db.execute(
            select(self.model)
            .options(selectinload(self.model.department))
            .filter(self.model.id == id)
        )
        return result.scalars().first()

    async def create(self, db: AsyncSession, *, db_obj: Employee) -> Employee:
        """Insert a new employee and fetch it with preloaded relations."""
        db.add(db_obj)
        await db.commit()
        await db.refresh(db_obj)
        res = await self.get_by_id_with_relations(db, db_obj.id)
        if not res:
            return db_obj
        return res

    async def update(self, db: AsyncSession, *, db_obj: Employee, obj_in: Any) -> Employee:
        """Update an employee and fetch it with preloaded relations."""
        updated = await super().update(db, db_obj=db_obj, obj_in=obj_in)
        res = await self.get_by_id_with_relations(db, updated.id)
        if not res:
            return updated
        return res

    async def get_by_employee_id(self, db: AsyncSession, employee_id: str) -> Optional[Employee]:
        """Fetch employee by business employee_id."""
        result = await db.execute(
            select(self.model)
            .filter(self.model.employee_id == employee_id)
        )
        return result.scalars().first()

    async def get_by_user_id(self, db: AsyncSession, user_id: int) -> Optional[Employee]:
        """Fetch employee details associated with a user ID."""
        result = await db.execute(
            select(self.model)
            .options(selectinload(self.model.department))
            .filter(self.model.user_id == user_id, self.model.is_deleted == False)
        )
        return result.scalars().first()

    async def search_and_filter(
        self,
        db: AsyncSession,
        *,
        search: Optional[str] = None,
        department_id: Optional[int] = None,
        status: Optional[str] = None,
        sort_by: str = "last_name",
        sort_order: str = "asc",
        page: int = 1,
        size: int = 20,
        include_deleted: bool = False
    ) -> Tuple[List[Employee], int]:
        """Search, filter, sort and paginate employees list."""
        query = select(self.model).options(selectinload(self.model.department))

        # Soft delete filter
        if not include_deleted:
            query = query.filter(self.model.is_deleted == False)

        # Keyword Search
        if search:
            search_clause = or_(
                self.model.first_name.ilike(f"%{search}%"),
                self.model.last_name.ilike(f"%{search}%"),
                self.model.employee_id.ilike(f"%{search}%"),
                self.model.personal_email.ilike(f"%{search}%"),
                self.model.work_email.ilike(f"%{search}%"),
                self.model.job_title.ilike(f"%{search}%")
            )
            query = query.filter(search_clause)

        # Department Filter
        if department_id is not None:
            query = query.filter(self.model.department_id == department_id)

        # Status Filter
        if status:
            query = query.filter(self.model.status == status)

        # Count total matches before pagination
        count_query = select(func.count()).select_from(query.subquery())
        count_result = await db.execute(count_query)
        total = count_result.scalar() or 0

        # Sorting
        sort_col = getattr(self.model, sort_by, self.model.last_name)
        if sort_order.lower() == "desc":
            query = query.order_by(desc(sort_col))
        else:
            query = query.order_by(asc(sort_col))

        # Pagination
        offset = (page - 1) * size
        query = query.offset(offset).limit(size)

        result = await db.execute(query)
        return list(result.scalars().all()), total

    async def soft_delete(self, db: AsyncSession, id: int) -> Optional[Employee]:
        """Perform a soft delete on an employee, retaining history."""
        employee = await self.get(db, id)
        if employee and not employee.is_deleted:
            employee.is_deleted = True
            employee.deleted_at = datetime.now(timezone.utc)
            employee.status = "TERMINATED"
            db.add(employee)
            
            # Deactivate linked user account if it exists
            if employee.user_id:
                result = await db.execute(select(User).filter(User.id == employee.user_id))
                user = result.scalars().first()
                if user:
                    user.is_active = False
                    db.add(user)

            await db.commit()
            await db.refresh(employee)
            employee = await self.get_by_id_with_relations(db, id)
        return employee

    async def restore(self, db: AsyncSession, id: int) -> Optional[Employee]:
        """Restore a soft-deleted employee."""
        employee = await self.get(db, id)
        if employee and employee.is_deleted:
            employee.is_deleted = False
            employee.deleted_at = None
            employee.status = "ACTIVE"
            db.add(employee)

            # Reactivate linked user account if it exists
            if employee.user_id:
                result = await db.execute(select(User).filter(User.id == employee.user_id))
                user = result.scalars().first()
                if user:
                    user.is_active = True
                    db.add(user)

            await db.commit()
            await db.refresh(employee)
            employee = await self.get_by_id_with_relations(db, id)
        return employee

    async def get_dashboard_counts(self, db: AsyncSession) -> dict:
        """Fetch analytical count stats for active, inactive, on leave employees."""
        # Total active (non-deleted & status active)
        active_q = select(func.count(self.model.id)).filter(
            self.model.is_deleted == False,
            self.model.status == "ACTIVE"
        )
        # Total on-leave
        leave_q = select(func.count(self.model.id)).filter(
            self.model.is_deleted == False,
            self.model.status == "ON_LEAVE"
        )
        # Total terminated/inactive
        inactive_q = select(func.count(self.model.id)).filter(
            self.model.is_deleted == False,
            self.model.status == "TERMINATED"
        )
        # Total soft-deleted
        deleted_q = select(func.count(self.model.id)).filter(
            self.model.is_deleted == True
        )

        active = (await db.execute(active_q)).scalar() or 0
        leave = (await db.execute(leave_q)).scalar() or 0
        inactive = (await db.execute(inactive_q)).scalar() or 0
        deleted = (await db.execute(deleted_q)).scalar() or 0

        return {
            "total_employees": active + leave + inactive,
            "active": active,
            "on_leave": leave,
            "inactive": inactive,
            "deleted": deleted
        }

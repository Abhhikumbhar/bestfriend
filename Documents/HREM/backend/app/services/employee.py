from datetime import datetime, timezone
from typing import Optional, List, Dict, Any, Tuple
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.employee import Employee
from app.models.user import User
from app.repositories.employee import EmployeeRepository
from app.repositories.user import UserRepository
from app.repositories.audit import AuditLogRepository
from app.schemas.employee import EmployeeCreate, EmployeeUpdate

class EmployeeService:
    def __init__(self):
        self.employee_repo = EmployeeRepository()
        self.user_repo = UserRepository()
        self.audit_repo = AuditLogRepository()

    async def generate_next_employee_id(self, db: AsyncSession) -> str:
        """Scan active registry and return the next sequential ID, starting at EMP-1001."""
        query = select(Employee.employee_id).order_by(Employee.id.desc()).limit(1)
        res = await db.execute(query)
        latest_id = res.scalar()
        
        if not latest_id:
            return "EMP-1001"

        try:
            # Parse number from EMP-XXXX
            numeric_part = int(latest_id.split("-")[1])
            return f"EMP-{numeric_part + 1}"
        except (IndexError, ValueError):
            return "EMP-1001"

    async def create_employee(
        self, db: AsyncSession, *, employee_in: EmployeeCreate, creator_id: int
    ) -> Employee:
        """Create a new employee and link their login account, checking for duplicate emails."""
        # Validate unique emails
        if employee_in.work_email:
            # Check if another employee has this work email
            q = select(Employee).filter(Employee.work_email == employee_in.work_email)
            res = await db.execute(q)
            if res.scalars().first():
                raise ValueError("An employee with this work email already exists")

        # Generate business ID stamp
        emp_id = await self.generate_next_employee_id(db)

        # Check if there is an inactive or unlinked User with the same work email
        # If so, link it
        linked_user_id = None
        if employee_in.work_email:
            linked_user = await self.user_repo.get_by_email(db, employee_in.work_email)
            if linked_user:
                linked_user_id = linked_user.id
                # Update user role to EMPLOYEE for security
                linked_user.role = "EMPLOYEE"
                db.add(linked_user)

        db_employee = Employee(
            first_name=employee_in.first_name,
            last_name=employee_in.last_name,
            employee_id=emp_id,
            user_id=linked_user_id,
            department_id=employee_in.department_id,
            phone=employee_in.phone,
            personal_email=employee_in.personal_email,
            work_email=employee_in.work_email,
            job_title=employee_in.job_title,
            hire_date=employee_in.hire_date,
            status=employee_in.status,
            salary=employee_in.salary,
            documents=[]
        )
        
        created_emp = await self.employee_repo.create(db, db_obj=db_employee)

        # Audit logging
        await self.audit_repo.log_activity(
            db,
            user_id=creator_id,
            action="CREATE_EMPLOYEE",
            details=f"Created employee {created_emp.first_name} {created_emp.last_name} ({created_emp.employee_id})"
        )

        return created_emp

    async def update_employee(
        self, db: AsyncSession, *, id: int, employee_in: EmployeeUpdate, editor_id: int
    ) -> Employee:
        """Update employee details and audit the edit transaction."""
        employee = await self.employee_repo.get(db, id)
        if not employee:
            raise ValueError("Employee not found")

        # Check email duplicate if work email is changing
        if employee_in.work_email and employee_in.work_email != employee.work_email:
            q = select(Employee).filter(Employee.work_email == employee_in.work_email, Employee.id != id)
            res = await db.execute(q)
            if res.scalars().first():
                raise ValueError("An employee with this work email already exists")

        # If work email changes, see if we should sync user association
        if employee_in.work_email and employee_in.work_email != employee.work_email:
            linked_user = await self.user_repo.get_by_email(db, employee_in.work_email)
            if linked_user:
                employee.user_id = linked_user.id

        updated_employee = await self.employee_repo.update(db, db_obj=employee, obj_in=employee_in)

        # Audit
        await self.audit_repo.log_activity(
            db,
            user_id=editor_id,
            action="UPDATE_EMPLOYEE",
            details=f"Updated details for employee: {updated_employee.employee_id}"
        )

        return updated_employee

    async def soft_delete_employee(self, db: AsyncSession, *, id: int, deleter_id: int) -> Employee:
        """Soft delete employee details, suspending accounts for compliance audits."""
        employee = await self.employee_repo.get(db, id)
        if not employee:
            raise ValueError("Employee not found")
        
        deleted_emp = await self.employee_repo.soft_delete(db, id)

        # Audit
        await self.audit_repo.log_activity(
            db,
            user_id=deleter_id,
            action="DELETE_EMPLOYEE",
            details=f"Soft deleted employee: {employee.employee_id}"
        )
        return deleted_emp

    async def restore_employee(self, db: AsyncSession, *, id: int, restorer_id: int) -> Employee:
        """Restore a soft-deleted employee record and reactive user login access."""
        employee = await self.employee_repo.get(db, id)
        if not employee:
            raise ValueError("Employee not found")
            
        restored_emp = await self.employee_repo.restore(db, id)

        # Audit
        await self.audit_repo.log_activity(
            db,
            user_id=restorer_id,
            action="RESTORE_EMPLOYEE",
            details=f"Restored soft-deleted employee: {employee.employee_id}"
        )
        return restored_emp

    async def get_employee_by_id(self, db: AsyncSession, id: int) -> Employee:
        """Retrieve full employee detail profiles including links."""
        employee = await self.employee_repo.get_by_id_with_relations(db, id)
        if not employee:
            raise ValueError("Employee not found")
        return employee

    async def list_employees(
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
        """Fetch list of company employees with custom filters."""
        return await self.employee_repo.search_and_filter(
            db,
            search=search,
            department_id=department_id,
            status=status,
            sort_by=sort_by,
            sort_order=sort_order,
            page=page,
            size=size,
            include_deleted=include_deleted
        )

    async def update_profile_picture(self, db: AsyncSession, *, id: int, url: str, editor_id: int) -> Employee:
        """Assign profile image url link path to employee files."""
        employee = await self.employee_repo.get(db, id)
        if not employee:
            raise ValueError("Employee not found")

        employee.profile_picture_url = url
        db.add(employee)
        await db.commit()
        await db.refresh(employee)

        await self.audit_repo.log_activity(
            db,
            user_id=editor_id,
            action="UPLOAD_PROFILE_PIC",
            details=f"Updated profile photo for: {employee.employee_id}"
        )
        # Fetch with department relationship preloaded to avoid MissingGreenlet error
        updated = await self.employee_repo.get_by_id_with_relations(db, id)
        return updated if updated else employee

    async def upload_document(
        self, db: AsyncSession, *, id: int, name: str, url: str, editor_id: int
    ) -> Employee:
        """Attach verified PDF/document record metadata to employee file lists."""
        employee = await self.employee_repo.get(db, id)
        if not employee:
            raise ValueError("Employee not found")

        # Mutate lists carefully to support JSON column modifications properly
        current_docs = list(employee.documents) if employee.documents else []
        current_docs.append({
            "name": name,
            "url": url,
            "uploaded_at": datetime.now(timezone.utc).isoformat()
        })
        employee.documents = current_docs
        
        db.add(employee)
        await db.commit()
        await db.refresh(employee)

        await self.audit_repo.log_activity(
            db,
            user_id=editor_id,
            action="UPLOAD_DOCUMENT",
            details=f"Uploaded document '{name}' for employee: {employee.employee_id}"
        )
        # Fetch with department relationship preloaded to avoid MissingGreenlet error
        updated = await self.employee_repo.get_by_id_with_relations(db, id)
        return updated if updated else employee
        
    async def get_dashboard_stats(self, db: AsyncSession) -> dict:
        """Fetch general count analytics for employee dashboard."""
        return await self.employee_repo.get_dashboard_counts(db)

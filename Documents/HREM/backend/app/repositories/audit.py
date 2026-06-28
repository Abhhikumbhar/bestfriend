from typing import List, Optional, Tuple
from sqlalchemy import select, func, desc
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload
from app.repositories.base import BaseRepository
from app.models.audit import AuditLog

class AuditLogRepository(BaseRepository[AuditLog]):
    def __init__(self):
        super().__init__(AuditLog)

    async def get_logs(
        self,
        db: AsyncSession,
        *,
        user_id: Optional[int] = None,
        action: Optional[str] = None,
        page: int = 1,
        size: int = 50
    ) -> Tuple[List[AuditLog], int]:
        """Fetch audit log list with pagination."""
        query = select(self.model).options(selectinload(self.model.user)).order_by(self.model.created_at.desc())

        if user_id is not None:
            query = query.filter(self.model.user_id == user_id)
        if action:
            query = query.filter(self.model.action == action)

        # Count total matches
        count_query = select(func.count()).select_from(query.subquery())
        count_res = await db.execute(count_query)
        total = count_res.scalar() or 0

        # Pagination
        offset = (page - 1) * size
        query = query.offset(offset).limit(size)

        result = await db.execute(query)
        return list(result.scalars().all()), total

    async def log_activity(
        self,
        db: AsyncSession,
        *,
        user_id: Optional[int],
        action: str,
        ip_address: Optional[str] = None,
        user_agent: Optional[str] = None,
        details: Optional[str] = None
    ) -> AuditLog:
        """Helper to create and write an audit activity entry."""
        log = AuditLog(
            user_id=user_id,
            action=action,
            ip_address=ip_address,
            user_agent=user_agent,
            details=details
        )
        db.add(log)
        await db.commit()
        await db.refresh(log)
        return log

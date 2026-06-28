from typing import List
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.repositories.base import BaseRepository
from app.models.notification import Notification

class NotificationRepository(BaseRepository[Notification]):
    def __init__(self):
        super().__init__(Notification)

    async def get_user_notifications(self, db: AsyncSession, user_id: int, include_read: bool = False) -> List[Notification]:
        """Fetch notifications of a user, optionally including already read ones."""
        query = select(self.model).filter(self.model.user_id == user_id)
        if not include_read:
            query = query.filter(self.model.is_read == False)
        query = query.order_by(self.model.created_at.desc())
        
        result = await db.execute(query)
        return list(result.scalars().all())

    async def mark_as_read(self, db: AsyncSession, notification_id: int) -> Optional[Notification]:
        """Mark a notification as read."""
        notif = await self.get(db, notification_id)
        if notif and not notif.is_read:
            notif.is_read = True
            db.add(notif)
            await db.commit()
            await db.refresh(notif)
        return notif

    async def mark_all_as_read(self, db: AsyncSession, user_id: int) -> int:
        """Mark all notifications of a user as read."""
        result = await db.execute(
            select(self.model).filter(self.model.user_id == user_id, self.model.is_read == False)
        )
        notifs = result.scalars().all()
        count = 0
        for notif in notifs:
            notif.is_read = True
            db.add(notif)
            count += 1
        if count > 0:
            await db.commit()
        return count

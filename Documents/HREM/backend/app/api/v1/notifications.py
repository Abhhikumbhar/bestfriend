from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.api.deps import get_current_user
from app.models.user import User
from app.schemas.notification import NotificationResponse
from app.repositories.notification import NotificationRepository

router = APIRouter()
notif_repo = NotificationRepository()

@router.get("/", response_model=List[NotificationResponse])
async def read_notifications(
    include_read: bool = False,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
) -> Any:
    """Retrieve notifications list for the logged-in user."""
    return await notif_repo.get_user_notifications(db, user_id=current_user.id, include_read=include_read)

@router.post("/{id}/read", response_model=NotificationResponse)
async def read_single_notification(
    id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
) -> Any:
    """Mark a notification as read."""
    notif = await notif_repo.get(db, id)
    if not notif:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Notification not found"
        )
    if notif.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Forbidden"
        )
    return await notif_repo.mark_as_read(db, id)

@router.post("/read-all")
async def read_all_notifications(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
) -> Any:
    """Mark all pending notifications as read."""
    count = await notif_repo.mark_all_as_read(db, user_id=current_user.id)
    return {"message": f"Successfully marked {count} notifications as read."}

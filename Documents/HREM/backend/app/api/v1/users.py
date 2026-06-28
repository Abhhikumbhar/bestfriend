from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.core.database import get_db
from app.api.deps import RoleChecker
from app.models.user import User
from app.schemas.user import UserResponse, UserUpdate
from app.repositories.user import UserRepository

router = APIRouter()
user_repo = UserRepository()

admin_only = RoleChecker(["ADMIN"])

@router.get("/", response_model=List[UserResponse])
async def read_users(
    current_user: User = Depends(admin_only),
    db: AsyncSession = Depends(get_db)
) -> Any:
    """Retrieve list of all users registered (Admin console)."""
    result = await db.execute(select(User).order_by(User.id.desc()))
    return list(result.scalars().all())

@router.put("/{id}/role", response_model=UserResponse)
async def update_user_role(
    id: int,
    role: str,
    current_user: User = Depends(admin_only),
    db: AsyncSession = Depends(get_db)
) -> Any:
    """Modify role assignments for a user account (Admin only)."""
    if role not in ["ADMIN", "HR_MANAGER", "EMPLOYEE"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid role configuration"
        )
    
    user = await user_repo.get(db, id)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )

    user.role = role
    db.add(user)
    await db.commit()
    await db.refresh(user)
    return user

@router.put("/{id}/toggle-active", response_model=UserResponse)
async def toggle_user_active(
    id: int,
    current_user: User = Depends(admin_only),
    db: AsyncSession = Depends(get_db)
) -> Any:
    """Suspend or reactivate a user account login access (Admin only)."""
    if id == current_user.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot toggle active state of your own logged-in admin account"
        )

    user = await user_repo.get(db, id)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )

    user.is_active = not user.is_active
    db.add(user)
    await db.commit()
    await db.refresh(user)
    return user

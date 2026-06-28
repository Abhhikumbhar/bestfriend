from typing import Optional
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.repositories.base import BaseRepository
from app.models.user import User
from app.models.refresh_token import RefreshToken

class UserRepository(BaseRepository[User]):
    def __init__(self):
        super().__init__(User)

    async def get_by_email(self, db: AsyncSession, email: str) -> Optional[User]:
        """Fetch user by unique email address."""
        result = await db.execute(select(self.model).filter(self.model.email == email))
        return result.scalars().first()

class RefreshTokenRepository(BaseRepository[RefreshToken]):
    def __init__(self):
        super().__init__(RefreshToken)

    async def get_by_token(self, db: AsyncSession, token: str) -> Optional[RefreshToken]:
        """Fetch details of a refresh token."""
        result = await db.execute(select(self.model).filter(self.model.token == token))
        return result.scalars().first()

    async def remove_by_token(self, db: AsyncSession, token: str) -> bool:
        """Remove/invalidate a refresh token."""
        db_token = await self.get_by_token(db, token)
        if db_token:
            await db.delete(db_token)
            await db.commit()
            return True
        return False
        
    async def remove_by_user_id(self, db: AsyncSession, user_id: int) -> int:
        """Invalidate all refresh tokens of a user."""
        result = await db.execute(select(self.model).filter(self.model.user_id == user_id))
        tokens = result.scalars().all()
        count = 0
        for token in tokens:
            await db.delete(token)
            count += 1
        if count > 0:
            await db.commit()
        return count

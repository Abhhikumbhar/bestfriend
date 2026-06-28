import os
from datetime import datetime, timedelta, timezone
import secrets
from typing import Optional, Tuple
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.security import (
    get_password_hash,
    verify_password,
    create_access_token,
    create_refresh_token,
    verify_token
)
from app.core.config import settings
from app.models.user import User
from app.models.refresh_token import RefreshToken
from app.models.employee import Employee
from app.models.notification import Notification
from app.repositories.user import UserRepository, RefreshTokenRepository
from app.repositories.audit import AuditLogRepository
from app.repositories.notification import NotificationRepository
from app.schemas.user import UserCreate, UserLogin, Token

class AuthService:
    def __init__(self):
        self.user_repo = UserRepository()
        self.token_repo = RefreshTokenRepository()
        self.audit_repo = AuditLogRepository()
        self.notif_repo = NotificationRepository()

    async def register_user(
        self, db: AsyncSession, *, user_in: UserCreate, ip_address: Optional[str] = None, user_agent: Optional[str] = None
    ) -> User:
        """Register a new user in the system."""
        # Check if email is already taken
        existing_user = await self.user_repo.get_by_email(db, user_in.email)
        if existing_user:
            raise ValueError("Email already registered")

        hashed_password = get_password_hash(user_in.password)
        db_user = User(
            email=user_in.email,
            hashed_password=hashed_password,
            role=user_in.role,
            is_active=True,
            is_verified=False  # Simulating verification flow
        )
        created_user = await self.user_repo.create(db, db_obj=db_user)

        # Log Audit activity
        await self.audit_repo.log_activity(
            db,
            user_id=created_user.id,
            action="REGISTER",
            ip_address=ip_address,
            user_agent=user_agent,
            details=f"User registered with role: {created_user.role}"
        )
        
        # Add welcome notification
        notif = Notification(
            user_id=created_user.id,
            title="Welcome to HRMS",
            message="Your account has been created successfully. Welcome aboard!"
        )
        db.add(notif)
        await db.commit()
        
        return created_user

    async def authenticate(
        self, db: AsyncSession, *, login_in: UserLogin, ip_address: Optional[str] = None, user_agent: Optional[str] = None
    ) -> Tuple[User, Token]:
        """Authenticate user login credentials and return session tokens."""
        user = await self.user_repo.get_by_email(db, login_in.email)
        if not user:
            raise ValueError("Invalid email or password")
        if not user.is_active:
            raise ValueError("Account is suspended")

        if not verify_password(login_in.password, user.hashed_password):
            # Log failed login attempt
            await self.audit_repo.log_activity(
                db,
                user_id=user.id,
                action="LOGIN_FAILED",
                ip_address=ip_address,
                user_agent=user_agent,
                details="Invalid password attempt"
            )
            raise ValueError("Invalid email or password")

        # Create JWT session tokens
        access_token = create_access_token(user.id)
        refresh_token_str = create_refresh_token(user.id)

        # Persist refresh token in db
        expires_at = datetime.now(timezone.utc) + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS)
        db_refresh = RefreshToken(
            user_id=user.id,
            token=refresh_token_str,
            expires_at=expires_at
        )
        await self.token_repo.create(db, db_obj=db_refresh)

        # Log audit entry
        await self.audit_repo.log_activity(
            db,
            user_id=user.id,
            action="LOGIN",
            ip_address=ip_address,
            user_agent=user_agent,
            details="User logged in successfully"
        )

        token_res = Token(
            access_token=access_token,
            refresh_token=refresh_token_str
        )
        return user, token_res

    async def refresh_session(self, db: AsyncSession, *, refresh_token: str) -> Token:
        """Rotate and refresh session tokens using a valid refresh token."""
        # Decode and verify refresh token payload
        user_id_str = verify_token(refresh_token, token_type="refresh")
        if not user_id_str:
            raise ValueError("Invalid or expired refresh token")

        # Fetch refresh token record from database
        db_token = await self.token_repo.get_by_token(db, refresh_token)
        if not db_token or db_token.expires_at.replace(tzinfo=timezone.utc) < datetime.now(timezone.utc):
            if db_token:
                await db.delete(db_token)
                await db.commit()
            raise ValueError("Invalid or expired refresh token")

        user_id = int(user_id_str)
        user = await self.user_repo.get(db, user_id)
        if not user or not user.is_active:
            raise ValueError("User not found or suspended")

        # Invalidate old refresh token (rotate)
        await db.delete(db_token)

        # Generate new tokens
        new_access = create_access_token(user_id)
        new_refresh_str = create_refresh_token(user_id)

        # Persist new refresh token
        expires_at = datetime.now(timezone.utc) + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS)
        new_db_refresh = RefreshToken(
            user_id=user_id,
            token=new_refresh_str,
            expires_at=expires_at
        )
        await self.token_repo.create(db, db_obj=new_db_refresh)

        return Token(
            access_token=new_access,
            refresh_token=new_refresh_str
        )

    async def logout_user(self, db: AsyncSession, *, refresh_token: str) -> bool:
        """Terminate active user session by invalidating refresh tokens."""
        return await self.token_repo.remove_by_token(db, refresh_token)

    async def change_password(self, db: AsyncSession, *, user_id: int, old_password: str, new_password: str) -> bool:
        """Change user password after confirming old password."""
        user = await self.user_repo.get(db, user_id)
        if not user or not user.is_active:
            raise ValueError("User not found")

        if not verify_password(old_password, user.hashed_password):
            raise ValueError("Incorrect old password")

        user.hashed_password = get_password_hash(new_password)
        db.add(user)
        # Force terminate all active sessions on password change for security
        await self.token_repo.remove_by_user_id(db, user_id)
        await db.commit()
        return True

    async def request_password_reset(self, db: AsyncSession, *, email: str) -> str:
        """Initiate password recovery by returning a mock reset link/token."""
        user = await self.user_repo.get_by_email(db, email)
        if not user:
            # Silently return to prevent user enumeration attacks in SaaS production environment
            return "simulated-token-sent"

        # Generate temporary JWT for password reset (valid for 15 mins)
        reset_token = create_access_token(user.id, expires_delta=timedelta(minutes=15))
        
        # Simulate Email sending by writing to local file/console logs
        email_dir = os.path.join(settings.UPLOAD_DIR, "emails")
        os.makedirs(email_dir, exist_ok=True)
        reset_link = f"http://localhost:5173/reset-password?token={reset_token}"
        
        # Log email simulated content
        print(f"\n[EMAIL SIMULATION] Sending password reset to {email}. Link: {reset_link}\n")
        with open(os.path.join(email_dir, f"reset_{user.id}_{int(datetime.now().timestamp())}.html"), "w") as f:
            f.write(f"<h1>Password Reset</h1><p>Please use the following link to reset your password: <a href='{reset_link}'>{reset_link}</a></p>")

        return reset_token

    async def reset_password(self, db: AsyncSession, *, reset_token: str, new_password: str) -> bool:
        """Reset password using verified recovery token."""
        user_id_str = verify_token(reset_token, token_type="access")
        if not user_id_str:
            raise ValueError("Invalid or expired reset token")

        user_id = int(user_id_str)
        user = await self.user_repo.get(db, user_id)
        if not user or not user.is_active:
            raise ValueError("User not found or suspended")

        user.hashed_password = get_password_hash(new_password)
        db.add(user)
        await self.token_repo.remove_by_user_id(db, user_id)
        await db.commit()
        return True

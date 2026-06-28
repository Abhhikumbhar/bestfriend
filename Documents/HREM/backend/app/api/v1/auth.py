from fastapi import APIRouter, Depends, HTTPException, status, Request
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.ext.asyncio import AsyncSession
from typing import Any
from app.core.database import get_db
from app.services.auth import AuthService
from app.api.deps import get_current_user
from app.models.user import User
from app.schemas.user import (
    UserCreate,
    UserLogin,
    Token,
    UserResponse,
    ForgotPasswordRequest,
    ResetPasswordRequest,
    ChangePasswordRequest
)
from app.repositories.employee import EmployeeRepository

router = APIRouter()
auth_service = AuthService()
employee_repo = EmployeeRepository()

@router.post("/register", response_model=UserResponse)
async def register(
    request: Request,
    user_in: UserCreate,
    db: AsyncSession = Depends(get_db)
) -> Any:
    """Create a new user profile."""
    try:
        ip = request.client.host if request.client else None
        agent = request.headers.get("user-agent")
        user = await auth_service.register_user(
            db, user_in=user_in, ip_address=ip, user_agent=agent
        )
        return user
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )

@router.post("/login", response_model=Token)
async def login(
    request: Request,
    login_in: UserLogin,
    db: AsyncSession = Depends(get_db)
) -> Any:
    """Standard user login resulting in JWT session tokens."""
    try:
        ip = request.client.host if request.client else None
        agent = request.headers.get("user-agent")
        _, token = await auth_service.authenticate(
            db, login_in=login_in, ip_address=ip, user_agent=agent
        )
        return token
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=str(e)
        )

@router.post("/login-swagger", response_model=Token)
async def login_swagger(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: AsyncSession = Depends(get_db)
) -> Any:
    """OAuth2 password form login endpoint for Swagger interface authorization."""
    try:
        login_in = UserLogin(email=form_data.username, password=form_data.password)
        _, token = await auth_service.authenticate(db, login_in=login_in)
        return token
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=str(e)
        )

@router.post("/refresh", response_model=Token)
async def refresh_token(
    refresh_token: str,
    db: AsyncSession = Depends(get_db)
) -> Any:
    """Rotate and refresh session tokens."""
    try:
        token = await auth_service.refresh_session(db, refresh_token=refresh_token)
        return token
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )

@router.post("/logout")
async def logout(
    refresh_token: str,
    db: AsyncSession = Depends(get_db)
) -> Any:
    """Invalidate user refresh token to end session."""
    success = await auth_service.logout_user(db, refresh_token=refresh_token)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Token invalid or already logged out"
        )
    return {"message": "Successfully logged out"}

@router.post("/change-password")
async def change_password(
    password_in: ChangePasswordRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
) -> Any:
    """Modify logged-in account password."""
    try:
        await auth_service.change_password(
            db,
            user_id=current_user.id,
            old_password=password_in.old_password,
            new_password=password_in.new_password
        )
        return {"message": "Password changed successfully"}
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )

@router.post("/forgot-password")
async def forgot_password(
    forgot_in: ForgotPasswordRequest,
    db: AsyncSession = Depends(get_db)
) -> Any:
    """Simulate resetting password by logging link to system console logs."""
    await auth_service.request_password_reset(db, email=forgot_in.email)
    return {"message": "If email exists, a password reset link has been dispatched."}

@router.post("/reset-password")
async def reset_password(
    reset_in: ResetPasswordRequest,
    db: AsyncSession = Depends(get_db)
) -> Any:
    """Execute password reset using the token returned during forgot-password."""
    try:
        await auth_service.reset_password(
            db, reset_token=reset_in.token, new_password=reset_in.new_password
        )
        return {"message": "Password has been reset successfully."}
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )

@router.get("/me")
async def get_me(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
) -> Any:
    """Retrieve details of the active user profile, linking their associated employee record."""
    # Find employee profile associated with the user
    emp = await employee_repo.get_by_user_id(db, current_user.id)
    return {
        "id": current_user.id,
        "email": current_user.email,
        "role": current_user.role,
        "is_active": current_user.is_active,
        "is_verified": current_user.is_verified,
        "employee_id": emp.id if emp else None,
        "employee_code": emp.employee_id if emp else None
    }

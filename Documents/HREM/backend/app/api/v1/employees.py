import os
import shutil
from typing import Any, List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Query, File, UploadFile
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.core.config import settings
from app.api.deps import get_current_user, RoleChecker
from app.models.user import User
from app.schemas.employee import (
    EmployeeCreate,
    EmployeeUpdate,
    EmployeeResponse,
    EmployeePaginationResponse
)
from app.services.employee import EmployeeService

router = APIRouter()
employee_service = EmployeeService()

# Roles definitions
admin_or_hr = RoleChecker(["ADMIN", "HR_MANAGER"])

@router.get("/", response_model=EmployeePaginationResponse)
async def read_employees(
    search: Optional[str] = None,
    department_id: Optional[int] = None,
    status: Optional[str] = None,
    sort_by: str = "last_name",
    sort_order: str = "asc",
    page: int = Query(1, ge=1),
    size: int = Query(20, ge=1),
    include_deleted: bool = False,
    current_user: User = Depends(admin_or_hr),
    db: AsyncSession = Depends(get_db)
) -> Any:
    """Fetch paginated, filtered and sorted list of all corporate employees."""
    items, total = await employee_service.list_employees(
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
    pages = (total + size - 1) // size
    return {
        "items": items,
        "total": total,
        "page": page,
        "pages": pages,
        "size": size
    }

@router.get("/dashboard-stats")
async def get_stats(
    current_user: User = Depends(admin_or_hr),
    db: AsyncSession = Depends(get_db)
) -> Any:
    """Fetch aggregated count counts for employee registry dashboard."""
    return await employee_service.get_dashboard_stats(db)

@router.get("/{id}", response_model=EmployeeResponse)
async def read_employee(
    id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
) -> Any:
    """Fetch details of a single employee. Employees can only view their own record."""
    employee = await employee_service.get_employee_by_id(db, id)
    
    # Enforce data privacy: employees cannot view other employee details
    if current_user.role == "EMPLOYEE" and employee.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have permission to view this employee profile"
        )
    return employee

@router.post("/", response_model=EmployeeResponse, status_code=status.HTTP_201_CREATED)
async def create_employee(
    employee_in: EmployeeCreate,
    current_user: User = Depends(admin_or_hr),
    db: AsyncSession = Depends(get_db)
) -> Any:
    """Register a new employee."""
    try:
        employee = await employee_service.create_employee(
            db, employee_in=employee_in, creator_id=current_user.id
        )
        return employee
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )

@router.put("/{id}", response_model=EmployeeResponse)
async def update_employee(
    id: int,
    employee_in: EmployeeUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
) -> Any:
    """Update employee details. Employees can edit their own profiles."""
    existing_employee = await employee_service.get_employee_by_id(db, id)
    
    # Enforce edit authorization
    if current_user.role == "EMPLOYEE" and existing_employee.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have permission to modify this employee profile"
        )
        
    try:
        employee = await employee_service.update_employee(
            db, id=id, employee_in=employee_in, editor_id=current_user.id
        )
        return employee
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )

@router.delete("/{id}", response_model=EmployeeResponse)
async def delete_employee(
    id: int,
    current_user: User = Depends(admin_or_hr),
    db: AsyncSession = Depends(get_db)
) -> Any:
    """Soft delete an employee profile, retaining compliance logs."""
    try:
        employee = await employee_service.soft_delete_employee(
            db, id=id, deleter_id=current_user.id
        )
        return employee
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )

@router.post("/{id}/restore", response_model=EmployeeResponse)
async def restore_employee(
    id: int,
    current_user: User = Depends(admin_or_hr),
    db: AsyncSession = Depends(get_db)
) -> Any:
    """Restore a soft-deleted employee record."""
    try:
        employee = await employee_service.restore_employee(
            db, id=id, restorer_id=current_user.id
        )
        return employee
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )

@router.post("/{id}/upload-avatar", response_model=EmployeeResponse)
async def upload_avatar(
    id: int,
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
) -> Any:
    """Upload and set profile photo avatar."""
    employee = await employee_service.get_employee_by_id(db, id)
    if current_user.role == "EMPLOYEE" and employee.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only update your own profile picture"
        )

    # Validate file type
    if not file.content_type.startswith("image/"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="File must be an image type"
        )

    # Save file
    avatar_dir = os.path.join(settings.UPLOAD_DIR, "avatars")
    os.makedirs(avatar_dir, exist_ok=True)
    
    file_ext = os.path.splitext(file.filename)[1] if file.filename else ".jpg"
    filename = f"avatar_{id}_{int(datetime.now().timestamp())}{file_ext}"
    filepath = os.path.join(avatar_dir, filename)

    with open(filepath, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    relative_url = f"/uploads/avatars/{filename}"
    updated_emp = await employee_service.update_profile_picture(
        db, id=id, url=relative_url, editor_id=current_user.id
    )
    return updated_emp

@router.post("/{id}/upload-doc", response_model=EmployeeResponse)
async def upload_doc(
    id: int,
    document_name: str,
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
) -> Any:
    """Upload work contract or identification document PDF files."""
    employee = await employee_service.get_employee_by_id(db, id)
    if current_user.role == "EMPLOYEE" and employee.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only upload documents to your own profile"
        )

    # Save file
    doc_dir = os.path.join(settings.UPLOAD_DIR, "documents")
    os.makedirs(doc_dir, exist_ok=True)
    
    file_ext = os.path.splitext(file.filename)[1] if file.filename else ".pdf"
    filename = f"doc_{id}_{int(datetime.now().timestamp())}{file_ext}"
    filepath = os.path.join(doc_dir, filename)

    with open(filepath, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    relative_url = f"/uploads/documents/{filename}"
    updated_emp = await employee_service.upload_document(
        db, id=id, name=document_name, url=relative_url, editor_id=current_user.id
    )
    return updated_emp

# Inline datetime lookup helper to avoid lint errors
from datetime import datetime

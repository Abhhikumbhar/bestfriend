import pytest
from datetime import date
from app.models.user import User
from app.models.employee import Employee
from app.models.department import Department
from app.core.security import get_password_hash

# Mark all tests in this file as async using anyio
pytestmark = pytest.mark.anyio

@pytest.fixture
async def auth_headers(client, db_session):
    """Register an admin user and return headers with JWT token."""
    # Create admin user directly in DB
    admin = User(
        email="admin_test@example.com",
        hashed_password=get_password_hash("testpassword123"),
        role="ADMIN",
        is_active=True,
        is_verified=True
    )
    db_session.add(admin)
    await db_session.commit()

    # Login
    response = client.post(
        "/api/v1/auth/login",
        json={"email": "admin_test@example.com", "password": "testpassword123"}
    )
    token = response.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}

async def test_pending_payroll_adjustments(client, db_session, auth_headers):
    """Test generating a pending payroll statement and adjusting it."""
    headers = auth_headers

    # Create employee in DB
    dept = Department(name="Test Engineering", code="TEST-ENG")
    db_session.add(dept)
    await db_session.commit()
    await db_session.refresh(dept)

    emp = Employee(
        first_name="Test",
        last_name="User",
        employee_id="EMP-9999",
        department_id=dept.id,
        work_email="testemployee@example.com",
        job_title="Software Developer",
        hire_date=date(2026, 1, 1),
        salary=5000.0,
        status="ACTIVE"
    )
    db_session.add(emp)
    await db_session.commit()
    await db_session.refresh(emp)

    # 1. Generate payroll for month 6, year 2026
    response = client.post(
        "/api/v1/payroll/",
        json={"employee_id": emp.id, "month": 6, "year": 2026, "bonus": 0.0, "deductions": 0.0},
        headers=headers
    )
    assert response.status_code == 201
    data = response.json()
    assert data["basic_salary"] == 5000.0
    assert data["bonus"] == 0.0
    assert data["deductions"] == 0.0
    assert data["net_salary"] == 5000.0
    assert data["status"] == "PENDING"

    # 2. Adjust payroll (Generate again for same month/year with adjustments)
    response = client.post(
        "/api/v1/payroll/",
        json={"employee_id": emp.id, "month": 6, "year": 2026, "bonus": 500.0, "deductions": 200.0},
        headers=headers
    )
    assert response.status_code == 201
    data = response.json()
    assert data["basic_salary"] == 5000.0
    assert data["bonus"] == 500.0
    assert data["deductions"] == 200.0
    assert data["net_salary"] == 5300.0
    assert data["status"] == "PENDING"

def test_register_user(client):
    """Test user registration endpoint validations."""
    response = client.post(
        "/api/v1/auth/register",
        json={"email": "testuser@example.com", "password": "securepassword123", "role": "EMPLOYEE"}
    )
    assert response.status_code == 200
    data = response.json()
    assert data["email"] == "testuser@example.com"
    assert data["role"] == "EMPLOYEE"
    assert data["is_active"] is True

def test_login_user(client):
    """Test login credentials validation and token issuance."""
    # Register user first
    client.post(
        "/api/v1/auth/register",
        json={"email": "loginuser@example.com", "password": "loginpassword123", "role": "EMPLOYEE"}
    )
    
    # Authenticate user
    response = client.post(
        "/api/v1/auth/login",
        json={"email": "loginuser@example.com", "password": "loginpassword123"}
    )
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert "refresh_token" in data
    assert data["token_type"] == "bearer"

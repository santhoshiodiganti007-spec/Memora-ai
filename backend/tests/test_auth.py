import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from backend.app.main import app
from backend.app.database.base import Base
from backend.app.database.connection import get_db

SQLALCHEMY_TEST_DATABASE_URL = "sqlite:///./test_memora.db"
engine = create_engine(SQLALCHEMY_TEST_DATABASE_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()

app.dependency_overrides[get_db] = override_get_db
client = TestClient(app)

@pytest.fixture(autouse=True)
def setup_test_db():
    Base.metadata.create_all(bind=engine)
    yield
    Base.metadata.drop_all(bind=engine)

def test_register_and_login_flow():
    # 1. Register User
    reg_response = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Test User",
            "email": "test@example.com",
            "password": "SecretPassword123"
        }
    )
    assert reg_response.status_code == 201
    data = reg_response.json()
    assert "access_token" in data
    assert data["user"]["email"] == "test@example.com"

    # 2. Duplicate Registration Attempt
    dup_response = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Test User 2",
            "email": "test@example.com",
            "password": "AnotherPassword"
        }
    )
    assert dup_response.status_code == 400

    # 3. Login with Credentials
    login_response = client.post(
        "/api/v1/auth/login",
        json={
            "email": "test@example.com",
            "password": "SecretPassword123"
        }
    )
    assert login_response.status_code == 200
    token = login_response.json()["access_token"]

    # 4. Fetch Current User Profile
    me_response = client.get(
        "/api/v1/auth/me",
        headers={"Authorization": f"Bearer {token}"}
    )
    assert me_response.status_code == 200
    assert me_response.json()["email"] == "test@example.com"

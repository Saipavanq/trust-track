import os
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.main import app
from app.core.database import Base, get_db
from app.services.risk_engine import risk_engine
from app.services.compliance_engine import compliance_engine

# Setup in-memory test database
SQLALCHEMY_DATABASE_URL = "sqlite:///./test_trustguard.db"
engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def override_get_db():
    try:
        db = TestingSessionLocal()
        yield db
    finally:
        db.close()

app.dependency_overrides[get_db] = override_get_db

@pytest.fixture(autouse=True)
def setup_db():
    Base.metadata.create_all(bind=engine)
    yield
    Base.metadata.drop_all(bind=engine)
    if os.path.exists("./test_trustguard.db"):
        try:
            os.remove("./test_trustguard.db")
        except Exception:
            pass

client = TestClient(app)

def test_risk_engine_calculation():
    """Verify deterministic risk calculation L x I and severity mappings"""
    score, sev = risk_engine.calculate_risk(4, 5)
    assert score == 20
    assert sev == "CRITICAL"

    score, sev = risk_engine.calculate_risk(3, 3)
    assert score == 9
    assert sev == "MEDIUM"

    score, sev = risk_engine.calculate_risk(1, 2)
    assert score == 2
    assert sev == "LOW"

def test_user_registration_and_login():
    """Verify registration, JWT token issue, login, and auth profile endpoint"""
    reg_payload = {
        "email": "testciso@enterprise.com",
        "password": "SecurePassword123!",
        "full_name": "Test CISO",
        "role": "ADMIN"
    }
    response = client.post("/api/v1/auth/register", json=reg_payload)
    assert response.status_code == 201
    data = response.json()
    assert "access_token" in data
    token = data["access_token"]

    # Login
    login_res = client.post("/api/v1/auth/login", json={"email": "testciso@enterprise.com", "password": "SecurePassword123!"})
    assert login_res.status_code == 200
    assert "access_token" in login_res.json()

    # Get profile /me
    me_res = client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert me_res.status_code == 200
    assert me_res.json()["email"] == "testciso@enterprise.com"

def test_mock_integrations():
    """Verify mock operational system endpoints"""
    res = client.get("/api/v1/integrations/mock/iam")
    assert res.status_code == 200
    data = res.json()
    assert data["privileged_users"] == 47
    assert data["mfa_disabled"] == 3

    res_train = client.get("/api/v1/integrations/mock/training")
    assert res_train.status_code == 200
    assert res_train.json()["training_completed"] == 450

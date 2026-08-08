from fastapi import APIRouter
from app.schemas.schemas import MockIAMResponse, MockTrainingResponse, MockAssetResponse

router = APIRouter()

@router.get("/mock/iam", response_model=MockIAMResponse)
def get_mock_iam():
    """
    Simulates external Identity & Access Management (IAM) system API response (Section 19).
    """
    return MockIAMResponse(
        total_users=500,
        privileged_users=47,
        mfa_enabled=44,
        mfa_disabled=3,
        inactive_accounts=7
    )

@router.get("/mock/training", response_model=MockTrainingResponse)
def get_mock_training():
    """
    Simulates external Learning Management System (LMS) training API response (Section 20).
    """
    return MockTrainingResponse(
        total_employees=500,
        training_completed=450,
        training_pending=50
    )

@router.get("/mock/assets", response_model=MockAssetResponse)
def get_mock_assets():
    """
    Simulates external IT Asset Management & Vulnerability Scanner API response (Section 21).
    """
    return MockAssetResponse(
        total_servers=120,
        patched=110,
        unpatched=10,
        critical_unpatched=3
    )

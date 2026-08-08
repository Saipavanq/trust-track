from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.models import User, Organization, AuditLog
from app.schemas.schemas import ComplianceScoreResponse, ComplianceSummaryResponse
from app.services.compliance_engine import compliance_engine

router = APIRouter()

@router.get("/score", response_model=ComplianceScoreResponse)
def get_compliance_score(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    org = db.query(Organization).first()
    if not org:
        raise HTTPException(status_code=400, detail="No organization configured.")
    return compliance_engine.calculate_compliance_score(db, org.id)

@router.get("/summary", response_model=ComplianceSummaryResponse)
def get_compliance_summary(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    org = db.query(Organization).first()
    if not org:
        raise HTTPException(status_code=400, detail="No organization configured.")

    score_metrics = compliance_engine.calculate_compliance_score(db, org.id)
    frameworks = compliance_engine.get_framework_compliance(db, org.id)

    # Get recent audit logs
    recent_logs = db.query(AuditLog).order_by(AuditLog.timestamp.desc()).limit(10).all()
    events = [
        {
            "id": log.id,
            "action": log.action,
            "details": log.details,
            "timestamp": log.timestamp.strftime("%Y-%m-%d %H:%M:%S")
        } for log in recent_logs
    ]

    return ComplianceSummaryResponse(
        overall_score=score_metrics.score,
        score_metrics=score_metrics,
        frameworks=frameworks,
        recent_events=events
    )

@router.get("/frameworks")
def get_frameworks_coverage(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    org = db.query(Organization).first()
    if not org:
        return []
    return compliance_engine.get_framework_compliance(db, org.id)

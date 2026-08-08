from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.models import User, Organization, AuditReport
from app.schemas.schemas import ReportGenerateRequest, AuditReportResponse
from app.services.report_service import report_service
from app.services.audit_service import audit_service

router = APIRouter()

@router.post("/generate", response_model=AuditReportResponse, status_code=status.HTTP_201_CREATED)
def generate_report(
    req: ReportGenerateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    org = db.query(Organization).first()
    if not org:
        raise HTTPException(status_code=400, detail="No organization configured.")

    report = report_service.generate_report(
        db=db,
        organization_id=org.id,
        title=req.title,
        user_id=current_user.id
    )

    audit_service.log(
        db, action="REPORT_GENERATED", entity_type="AuditReport",
        user_id=current_user.id, user_email=current_user.email,
        entity_id=report.id, details=f"Generated audit report '{report.title}'"
    )

    return AuditReportResponse.model_validate(report)

@router.get("", response_model=List[AuditReportResponse])
def list_reports(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    org = db.query(Organization).first()
    if not org:
        return []
    reports = db.query(AuditReport).filter(AuditReport.organization_id == org.id).order_by(AuditReport.created_at.desc()).all()
    return [AuditReportResponse.model_validate(r) for r in reports]

@router.get("/{report_id}", response_model=AuditReportResponse)
def get_report(report_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    report = db.query(AuditReport).filter(AuditReport.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Audit report not found.")
    return AuditReportResponse.model_validate(report)

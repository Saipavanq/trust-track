from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.models import User, Organization, Risk, RiskStatus
from app.schemas.schemas import RiskCreate, RiskResponse
from app.services.risk_engine import risk_engine
from app.services.audit_service import audit_service

router = APIRouter()

@router.get("", response_model=List[RiskResponse])
def get_risks(
    severity: Optional[str] = None,
    status_filter: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    org = db.query(Organization).first()
    if not org:
        return []
    query = db.query(Risk).filter(Risk.organization_id == org.id)
    if severity:
        query = query.filter(Risk.severity == severity.upper())
    if status_filter:
        query = query.filter(Risk.status == status_filter.upper())
    
    risks = query.order_by(Risk.score.desc()).all()
    return [RiskResponse.model_validate(r) for r in risks]

@router.post("", response_model=RiskResponse, status_code=status.HTTP_201_CREATED)
def create_risk(
    risk_in: RiskCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    org = db.query(Organization).first()
    if not org:
        raise HTTPException(status_code=400, detail="No organization configured.")

    # Calculate deterministic score via Risk Engine (Section 13)
    score, severity = risk_engine.calculate_risk(risk_in.likelihood, risk_in.impact)

    risk = Risk(
        organization_id=org.id,
        title=risk_in.title,
        description=risk_in.description,
        category=risk_in.category,
        likelihood=risk_in.likelihood,
        impact=risk_in.impact,
        score=score,
        severity=severity,
        status=RiskStatus.OPEN.value,
        owner=risk_in.owner
    )
    db.add(risk)
    db.commit()
    db.refresh(risk)

    audit_service.log(
        db, action="RISK_CREATED", entity_type="Risk",
        user_id=current_user.id, user_email=current_user.email,
        entity_id=risk.id, details=f"Created risk '{risk.title}' (Score: {score}, Severity: {severity})"
    )

    return RiskResponse.model_validate(risk)

@router.get("/matrix")
def get_risk_matrix(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """
    Returns 5x5 Likelihood vs Impact distribution matrix.
    """
    org = db.query(Organization).first()
    if not org:
        return {"matrix": {}}

    risks = db.query(Risk).filter(Risk.organization_id == org.id).all()
    
    # 5x5 matrix initialization (L: 1-5, I: 1-5)
    matrix = {}
    for l in range(1, 6):
        for i in range(1, 6):
            matrix[f"{l}_{i}"] = []

    for r in risks:
        key = f"{r.likelihood}_{r.impact}"
        if key in matrix:
            matrix[key].append({
                "id": r.id,
                "title": r.title,
                "score": r.score,
                "severity": r.severity,
                "owner": r.owner
            })

    return {"matrix": matrix}

@router.get("/{risk_id}", response_model=RiskResponse)
def get_risk(risk_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    risk = db.query(Risk).filter(Risk.id == risk_id).first()
    if not risk:
        raise HTTPException(status_code=404, detail="Risk not found.")
    return RiskResponse.model_validate(risk)

@router.put("/{risk_id}", response_model=RiskResponse)
def update_risk(
    risk_id: str,
    risk_in: RiskCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    risk = db.query(Risk).filter(Risk.id == risk_id).first()
    if not risk:
        raise HTTPException(status_code=404, detail="Risk not found.")

    score, severity = risk_engine.calculate_risk(risk_in.likelihood, risk_in.impact)

    risk.title = risk_in.title
    risk.description = risk_in.description
    risk.category = risk_in.category
    risk.likelihood = risk_in.likelihood
    risk.impact = risk_in.impact
    risk.score = score
    risk.severity = severity
    if risk_in.owner:
        risk.owner = risk_in.owner

    db.commit()
    db.refresh(risk)

    audit_service.log(
        db, action="RISK_UPDATED", entity_type="Risk",
        user_id=current_user.id, user_email=current_user.email,
        entity_id=risk.id
    )

    return RiskResponse.model_validate(risk)

@router.delete("/{risk_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_risk(risk_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    risk = db.query(Risk).filter(Risk.id == risk_id).first()
    if not risk:
        raise HTTPException(status_code=404, detail="Risk not found.")
    db.delete(risk)
    db.commit()
    return None

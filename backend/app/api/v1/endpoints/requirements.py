from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.models import User, Requirement, Document, Organization
from app.schemas.schemas import RequirementResponse

router = APIRouter()

@router.get("", response_model=List[RequirementResponse])
def get_requirements(
    document_id: str = None,
    category: str = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    query = db.query(Requirement).join(Document)
    org = db.query(Organization).first()
    if org:
        query = query.filter(Document.organization_id == org.id)
    if document_id:
        query = query.filter(Requirement.document_id == document_id)
    if category:
        query = query.filter(Requirement.category == category)
        
    reqs = query.order_by(Requirement.created_at.desc()).all()
    return [RequirementResponse.model_validate(r) for r in reqs]

@router.get("/{requirement_id}")
def get_requirement_detail(
    requirement_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    req = db.query(Requirement).filter(Requirement.id == requirement_id).first()
    if not req:
        raise HTTPException(status_code=404, detail="Requirement not found.")

    return {
        "id": req.id,
        "code": req.code,
        "title": req.title,
        "description": req.description,
        "category": req.category,
        "source_text": req.source_text,
        "severity": req.severity,
        "confidence": req.confidence,
        "document_name": req.document.filename if req.document else "Unknown Document",
        "linked_risks": [
            {
                "id": r.id,
                "title": r.title,
                "score": r.score,
                "severity": r.severity
            } for r in req.risks
        ],
        "linked_controls": [
            {
                "id": c.id,
                "code": c.code,
                "name": c.name,
                "status": c.status,
                "owner": c.owner
            } for c in req.controls
        ]
    }

import hashlib
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.models import User, Organization, Evidence, EvidenceStatus, Control
from app.schemas.schemas import EvidenceCreate, EvidenceResponse, EvidenceVerifyRequest
from app.services.audit_service import audit_service

router = APIRouter()

@router.get("", response_model=List[EvidenceResponse])
def get_evidence_list(
    status_filter: str = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    org = db.query(Organization).first()
    if not org:
        return []
    query = db.query(Evidence).filter(Evidence.organization_id == org.id)
    if status_filter:
        query = query.filter(Evidence.status == status_filter.upper())
    
    items = query.order_by(Evidence.collected_at.desc()).all()
    return [EvidenceResponse.model_validate(e) for e in items]

@router.post("", response_model=EvidenceResponse, status_code=status.HTTP_201_CREATED)
def create_evidence(
    evidence_in: EvidenceCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    org = db.query(Organization).first()
    if not org:
        raise HTTPException(status_code=400, detail="No organization configured.")

    checksum = hashlib.sha256((evidence_in.name + str(datetime.utcnow())).encode()).hexdigest()

    evidence = Evidence(
        organization_id=org.id,
        name=evidence_in.name,
        source=evidence_in.source,
        evidence_type=evidence_in.evidence_type,
        file_path_or_url=evidence_in.file_path_or_url,
        data_payload=evidence_in.data_payload,
        hash_checksum=checksum,
        status=EvidenceStatus.PENDING.value,
        collected_at=datetime.utcnow(),
        notes=evidence_in.notes
    )
    db.add(evidence)
    db.commit()
    db.refresh(evidence)

    if evidence_in.control_ids:
        controls = db.query(Control).filter(Control.id.in_(evidence_in.control_ids)).all()
        evidence.controls = controls
        db.commit()

    audit_service.log(
        db, action="EVIDENCE_UPLOADED", entity_type="Evidence",
        user_id=current_user.id, user_email=current_user.email,
        entity_id=evidence.id, details=f"Uploaded evidence '{evidence.name}' ({evidence.evidence_type})"
    )

    return EvidenceResponse.model_validate(evidence)

@router.get("/{evidence_id}", response_model=EvidenceResponse)
def get_evidence(evidence_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    item = db.query(Evidence).filter(Evidence.id == evidence_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Evidence item not found.")
    return EvidenceResponse.model_validate(item)

@router.post("/{evidence_id}/verify", response_model=EvidenceResponse)
def verify_evidence(
    evidence_id: str,
    verify_in: EvidenceVerifyRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    item = db.query(Evidence).filter(Evidence.id == evidence_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Evidence item not found.")

    item.status = verify_in.status.value
    item.verified_at = datetime.utcnow()
    if verify_in.notes:
        item.notes = verify_in.notes

    db.commit()
    db.refresh(item)

    audit_service.log(
        db, action="EVIDENCE_VERIFIED", entity_type="Evidence",
        user_id=current_user.id, user_email=current_user.email,
        entity_id=item.id, details=f"Updated evidence verification status to {item.status}"
    )

    return EvidenceResponse.model_validate(item)

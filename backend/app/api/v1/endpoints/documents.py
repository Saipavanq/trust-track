import os
import shutil
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, BackgroundTasks, status
from sqlalchemy.orm import Session
from typing import List
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.models import User, Organization, Document, DocumentStatus, Requirement, Risk, Control, Framework
from app.schemas.schemas import DocumentResponse, RequirementResponse
from app.services.pdf_service import pdf_service
from app.services.ai_service import ai_service
from app.services.risk_engine import risk_engine
from app.services.audit_service import audit_service

router = APIRouter()

UPLOAD_DIR = "./uploaded_documents"
os.makedirs(UPLOAD_DIR, exist_ok=True)

@router.post("", response_model=DocumentResponse, status_code=status.HTTP_201_CREATED)
def upload_document(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF documents are supported.")

    org = db.query(Organization).first()
    if not org:
        raise HTTPException(status_code=400, detail="No organization configured.")

    file_location = os.path.join(UPLOAD_DIR, file.filename)
    with open(file_location, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    file_size = os.path.getsize(file_location)

    doc = Document(
        organization_id=org.id,
        filename=file.filename,
        file_path=file_location,
        file_size=file_size,
        status=DocumentStatus.UPLOADED.value,
        uploaded_by_id=current_user.id
    )
    db.add(doc)
    db.commit()
    db.refresh(doc)

    audit_service.log(
        db, action="DOCUMENT_UPLOADED", entity_type="Document",
        user_id=current_user.id, user_email=current_user.email,
        entity_id=doc.id, details=f"Uploaded policy document '{file.filename}'"
    )

    return DocumentResponse.model_validate(doc)

@router.get("", response_model=List[DocumentResponse])
def list_documents(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    org = db.query(Organization).first()
    if not org:
        return []
    docs = db.query(Document).filter(Document.organization_id == org.id).order_by(Document.created_at.desc()).all()
    return [DocumentResponse.model_validate(d) for d in docs]

@router.get("/{document_id}", response_model=DocumentResponse)
def get_document(document_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    doc = db.query(Document).filter(Document.id == document_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found.")
    return DocumentResponse.model_validate(doc)

@router.delete("/{document_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_document(document_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    doc = db.query(Document).filter(Document.id == document_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found.")

    if os.path.exists(doc.file_path):
        os.remove(doc.file_path)

    db.delete(doc)
    db.commit()

    audit_service.log(
        db, action="DOCUMENT_DELETED", entity_type="Document",
        user_id=current_user.id, user_email=current_user.email,
        entity_id=document_id
    )
    return None

@router.post("/{document_id}/analyze")
def analyze_document(
    document_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    doc = db.query(Document).filter(Document.id == document_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found.")

    doc.status = DocumentStatus.PROCESSING.value
    db.commit()

    try:
        # Step 1: Extract PDF text using PyMuPDF (fitz)
        extracted_text = pdf_service.extract_text_from_pdf(doc.file_path)

        # Step 2: Send text to AI Service (Gemini API or fallback parser)
        ai_response = ai_service.analyze_document_text(extracted_text)

        doc.summary = ai_response.document_summary
        doc.status = DocumentStatus.ANALYZED.value
        db.commit()

        # Step 3: Persist structured requirements, risks, and controls into database
        org_id = doc.organization_id
        frameworks_db = db.query(Framework).all()

        created_reqs_count = 0
        created_risks_count = 0
        created_controls_count = 0

        for req_idx, req_data in enumerate(ai_response.requirements, start=1):
            req_code = f"REQ-{req_idx:03d}"
            
            # Save Requirement
            new_req = Requirement(
                document_id=doc.id,
                code=req_code,
                title=req_data.requirement,
                description=f"Extracted requirement from {doc.filename}: {req_data.requirement}",
                category=req_data.category,
                source_text=req_data.source_text,
                severity=req_data.severity,
                confidence=req_data.confidence
            )
            db.add(new_req)
            db.commit()
            db.refresh(new_req)
            created_reqs_count += 1

            # Link frameworks (e.g. ISO 27001 / SOC 2)
            for fw in frameworks_db:
                if fw.name.lower() in req_data.framework.lower() or "ISO" in req_data.framework or "SOC" in req_data.framework:
                    fw.requirements.append(new_req)
            db.commit()

            # Save Risk (Calculate score via Deterministic Risk Engine)
            r_info = req_data.risk
            r_score, r_severity = risk_engine.calculate_risk(r_info.likelihood, r_info.impact)

            new_risk = Risk(
                organization_id=org_id,
                requirement_id=new_req.id,
                title=r_info.title,
                description=r_info.description,
                category=req_data.category,
                likelihood=r_info.likelihood,
                impact=r_info.impact,
                score=r_score,
                severity=r_severity,
                status="OPEN",
                owner="Security Team"
            )
            db.add(new_risk)
            db.commit()
            db.refresh(new_risk)
            created_risks_count += 1

            # Save Recommended Controls
            for c_idx, c_info in enumerate(req_data.recommended_controls, start=1):
                ctl_code = f"CTL-{req_data.category[:3].upper()}-{req_idx:02d}{c_idx:02d}"
                
                # Determine integration type helper
                integ = None
                if "MFA" in c_info.name.upper() or "USER" in c_info.name.upper() or "ACCESS" in c_info.name.upper():
                    integ = "MOCK_IAM"
                elif "TRAINING" in c_info.name.upper() or "AWARENESS" in c_info.name.upper():
                    integ = "MOCK_TRAINING"
                elif "PATCH" in c_info.name.upper() or "SERVER" in c_info.name.upper() or "VULNERABILITY" in c_info.name.upper():
                    integ = "MOCK_ASSETS"

                new_control = Control(
                    organization_id=org_id,
                    code=ctl_code,
                    name=c_info.name,
                    description=c_info.description,
                    control_type=c_info.control_type,
                    frequency=c_info.frequency,
                    owner=c_info.owner,
                    status="NOT_TESTED",
                    integration_type=integ
                )
                db.add(new_control)
                db.commit()
                db.refresh(new_control)
                created_controls_count += 1

                # Link control to requirement & risk
                new_control.requirements.append(new_req)
                new_control.risks.append(new_risk)
                db.commit()

        audit_service.log(
            db, action="DOCUMENT_ANALYZED", entity_type="Document",
            user_id=current_user.id, user_email=current_user.email,
            entity_id=doc.id,
            details=f"Analyzed '{doc.filename}' - Created {created_reqs_count} Reqs, {created_risks_count} Risks, {created_controls_count} Controls."
        )

        return {
            "success": True,
            "document_id": doc.id,
            "summary": doc.summary,
            "requirements_extracted": created_reqs_count,
            "risks_created": created_risks_count,
            "controls_created": created_controls_count
        }

    except Exception as e:
        doc.status = DocumentStatus.FAILED.value
        doc.error_message = str(e)
        db.commit()
        raise HTTPException(status_code=500, detail=f"Document analysis failed: {str(e)}")

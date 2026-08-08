from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.models import User, Organization, Control, ControlStatus
from app.schemas.schemas import ControlCreate, ControlResponse, ControlTestResult
from app.services.control_engine import control_engine
from app.services.audit_service import audit_service

router = APIRouter()

@router.get("", response_model=List[ControlResponse])
def get_controls(
    status_filter: Optional[str] = None,
    integration_type: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    org = db.query(Organization).first()
    if not org:
        return []
    query = db.query(Control).filter(Control.organization_id == org.id)
    if status_filter:
        query = query.filter(Control.status == status_filter.upper())
    if integration_type:
        query = query.filter(Control.integration_type == integration_type.upper())
    
    controls = query.order_by(Control.code.asc()).all()
    return [ControlResponse.model_validate(c) for c in controls]

@router.post("", response_model=ControlResponse, status_code=status.HTTP_201_CREATED)
def create_control(
    control_in: ControlCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    org = db.query(Organization).first()
    if not org:
        raise HTTPException(status_code=400, detail="No organization configured.")

    control = Control(
        organization_id=org.id,
        code=control_in.code,
        name=control_in.name,
        description=control_in.description,
        control_type=control_in.control_type.value,
        frequency=control_in.frequency.value,
        owner=control_in.owner,
        status=ControlStatus.NOT_TESTED.value,
        integration_type=control_in.integration_type
    )
    db.add(control)
    db.commit()
    db.refresh(control)

    audit_service.log(
        db, action="CONTROL_CREATED", entity_type="Control",
        user_id=current_user.id, user_email=current_user.email,
        entity_id=control.id, details=f"Created control '{control.code}' - {control.name}"
    )

    return ControlResponse.model_validate(control)

@router.get("/{control_id}", response_model=ControlResponse)
def get_control(control_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    control = db.query(Control).filter(Control.id == control_id).first()
    if not control:
        raise HTTPException(status_code=404, detail="Control not found.")
    return ControlResponse.model_validate(control)

@router.put("/{control_id}", response_model=ControlResponse)
def update_control(
    control_id: str,
    control_in: ControlCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    control = db.query(Control).filter(Control.id == control_id).first()
    if not control:
        raise HTTPException(status_code=404, detail="Control not found.")

    control.code = control_in.code
    control.name = control_in.name
    control.description = control_in.description
    control.control_type = control_in.control_type.value
    control.frequency = control_in.frequency.value
    control.owner = control_in.owner
    if control_in.integration_type:
        control.integration_type = control_in.integration_type

    db.commit()
    db.refresh(control)
    return ControlResponse.model_validate(control)

@router.delete("/{control_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_control(control_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    control = db.query(Control).filter(Control.id == control_id).first()
    if not control:
        raise HTTPException(status_code=404, detail="Control not found.")
    db.delete(control)
    db.commit()
    return None

@router.post("/{control_id}/test", response_model=ControlTestResult)
def test_control(
    control_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Executes automated control testing against mock integration connectors or rule engines.
    """
    control = db.query(Control).filter(Control.id == control_id).first()
    if not control:
        raise HTTPException(status_code=404, detail="Control not found.")

    integration_type = control.integration_type or "MOCK_IAM"

    try:
        status_res, score_pct, summary, details, task_created, task_id = control_engine.test_control_with_mock_data(
            db=db,
            control_id=control.id,
            integration_type=integration_type,
            user_id=current_user.id,
            user_email=current_user.email
        )

        return ControlTestResult(
            control_id=control.id,
            status=status_res,
            score_percentage=score_pct,
            summary=summary,
            details=details,
            remediation_task_created=task_created,
            remediation_task_id=task_id
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Control test failed: {str(e)}")

from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.models import User, Organization, RemediationTask, RemediationStatus
from app.schemas.schemas import RemediationTaskCreate, RemediationTaskResponse, RemediationUpdate
from app.services.audit_service import audit_service

router = APIRouter()

@router.get("", response_model=List[RemediationTaskResponse])
def get_remediation_tasks(
    status_filter: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    org = db.query(Organization).first()
    if not org:
        return []
    query = db.query(RemediationTask).filter(RemediationTask.organization_id == org.id)
    if status_filter:
        query = query.filter(RemediationTask.status == status_filter.upper())
    
    tasks = query.order_by(RemediationTask.created_at.desc()).all()
    return [RemediationTaskResponse.model_validate(t) for t in tasks]

@router.post("", response_model=RemediationTaskResponse, status_code=status.HTTP_201_CREATED)
def create_remediation_task(
    task_in: RemediationTaskCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    org = db.query(Organization).first()
    if not org:
        raise HTTPException(status_code=400, detail="No organization configured.")

    task = RemediationTask(
        organization_id=org.id,
        control_id=task_in.control_id,
        title=task_in.title,
        description=task_in.description,
        severity=task_in.severity.value,
        status=RemediationStatus.OPEN.value,
        assignee_id=task_in.assignee_id or current_user.id,
        due_date=task_in.due_date,
        notes=task_in.notes
    )
    db.add(task)
    db.commit()
    db.refresh(task)

    audit_service.log(
        db, action="REMEDIATION_CREATED", entity_type="RemediationTask",
        user_id=current_user.id, user_email=current_user.email,
        entity_id=task.id, details=f"Created remediation task '{task.title}'"
    )

    return RemediationTaskResponse.model_validate(task)

@router.put("/{task_id}", response_model=RemediationTaskResponse)
def update_remediation_task(
    task_id: str,
    task_update: RemediationUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    task = db.query(RemediationTask).filter(RemediationTask.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Remediation task not found.")

    prev_status = task.status
    if task_update.status:
        task.status = task_update.status.value
        if task_update.status in [RemediationStatus.RESOLVED, RemediationStatus.CLOSED]:
            task.resolved_at = datetime.utcnow()
    if task_update.assignee_id:
        task.assignee_id = task_update.assignee_id
    if task_update.notes:
        task.notes = f"{task.notes or ''}\n[{datetime.utcnow().strftime('%Y-%m-%d %H:%M')}]: {task_update.notes}"

    db.commit()
    db.refresh(task)

    audit_service.log(
        db, action="REMEDIATION_UPDATED", entity_type="RemediationTask",
        user_id=current_user.id, user_email=current_user.email,
        entity_id=task.id, previous_state=prev_status, new_state=task.status
    )

    return RemediationTaskResponse.model_validate(task)

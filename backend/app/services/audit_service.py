from sqlalchemy.orm import Session
from app.models.models import AuditLog
from datetime import datetime

class AuditService:
    @staticmethod
    def log(
        db: Session,
        action: str,
        entity_type: str,
        user_id: str = None,
        user_email: str = None,
        entity_id: str = None,
        details: str = None,
        previous_state: str = None,
        new_state: str = None
    ) -> AuditLog:
        """
        Creates an immutable audit trail entry for GRC activities.
        """
        entry = AuditLog(
            user_id=user_id,
            user_email=user_email or "System Engine",
            action=action,
            entity_type=entity_type,
            entity_id=entity_id,
            details=details,
            previous_state=previous_state,
            new_state=new_state,
            timestamp=datetime.utcnow()
        )
        db.add(entry)
        db.commit()
        db.refresh(entry)
        return entry

audit_service = AuditService()

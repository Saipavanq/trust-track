from fastapi import APIRouter
from app.api.v1.endpoints import auth, documents, requirements, risks, controls, evidence, compliance, remediation, integrations, reports, audit

api_router = APIRouter()

api_router.include_router(auth.router, prefix="/auth", tags=["Authentication"])
api_router.include_router(documents.router, prefix="/documents", tags=["Documents"])
api_router.include_router(requirements.router, prefix="/requirements", tags=["Requirements"])
api_router.include_router(risks.router, prefix="/risks", tags=["Risks"])
api_router.include_router(controls.router, prefix="/controls", tags=["Controls"])
api_router.include_router(evidence.router, prefix="/evidence", tags=["Evidence Repository"])
api_router.include_router(compliance.router, prefix="/compliance", tags=["Compliance Engine"])
api_router.include_router(remediation.router, prefix="/remediation", tags=["Remediation Engine"])
api_router.include_router(integrations.router, prefix="/integrations", tags=["Mock Operational Systems"])
api_router.include_router(reports.router, prefix="/reports", tags=["Audit Reports"])
api_router.include_router(audit.router, prefix="/audit-logs", tags=["Audit Trail"])

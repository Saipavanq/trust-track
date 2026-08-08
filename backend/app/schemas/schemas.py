from pydantic import BaseModel, EmailStr, Field
from typing import List, Optional, Any, Dict
from datetime import datetime
from app.models.models import UserRole, DocumentStatus, RequirementSeverity, RiskSeverity, RiskStatus, ControlType, ControlFrequency, ControlStatus, EvidenceStatus, RemediationStatus

# --- Auth Schemas ---
class UserCreate(BaseModel):
    email: EmailStr
    password: str
    full_name: str
    role: Optional[UserRole] = UserRole.ANALYST

class UserResponse(BaseModel):
    id: str
    email: EmailStr
    full_name: str
    role: str
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

# --- AI Extraction Response JSON Schemas (Sections 10 & 11) ---
class AIRiskRecommendation(BaseModel):
    title: str
    description: str
    likelihood: int = Field(ge=1, le=5)
    impact: int = Field(ge=1, le=5)

class AIControlRecommendation(BaseModel):
    name: str
    description: str
    control_type: str = "PREVENTIVE"  # PREVENTIVE | DETECTIVE | CORRECTIVE
    frequency: str = "MONTHLY"        # DAILY | WEEKLY | MONTHLY | QUARTERLY | ANNUAL
    owner: str = "Security Team"

class AIExtractedRequirement(BaseModel):
    requirement: str
    category: str
    framework: str = "ISO 27001 / SOC 2"
    source_text: str
    severity: str = "MEDIUM"  # LOW | MEDIUM | HIGH | CRITICAL
    risk: AIRiskRecommendation
    recommended_controls: List[AIControlRecommendation]
    evidence_required: List[str]
    confidence: float = 0.95

class AIDocumentAnalysisResponse(BaseModel):
    document_summary: str
    requirements: List[AIExtractedRequirement]

# --- Document Schemas ---
class DocumentResponse(BaseModel):
    id: str
    organization_id: str
    filename: str
    file_size: int
    status: str
    summary: Optional[str] = None
    error_message: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True

# --- Requirement Schemas ---
class RequirementResponse(BaseModel):
    id: str
    document_id: str
    code: Optional[str] = None
    title: str
    description: str
    category: str
    source_text: str
    severity: str
    confidence: float
    created_at: datetime

    class Config:
        from_attributes = True

# --- Risk Schemas ---
class RiskCreate(BaseModel):
    title: str
    description: str
    category: str
    likelihood: int = Field(ge=1, le=5)
    impact: int = Field(ge=1, le=5)
    owner: Optional[str] = "Security Team"

class RiskResponse(BaseModel):
    id: str
    organization_id: str
    requirement_id: Optional[str] = None
    title: str
    description: str
    category: str
    likelihood: int
    impact: int
    score: int
    severity: str
    status: str
    owner: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True

# --- Control Schemas ---
class ControlCreate(BaseModel):
    code: str
    name: str
    description: str
    control_type: ControlType = ControlType.PREVENTIVE
    frequency: ControlFrequency = ControlFrequency.MONTHLY
    owner: Optional[str] = "SecOps"
    integration_type: Optional[str] = None

class ControlResponse(BaseModel):
    id: str
    organization_id: str
    code: str
    name: str
    description: str
    control_type: str
    frequency: str
    owner: Optional[str] = None
    status: str
    last_tested_date: Optional[datetime] = None
    next_test_date: Optional[datetime] = None
    integration_type: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True

class ControlTestResult(BaseModel):
    control_id: str
    status: str  # PASS | PARTIAL | FAIL
    score_percentage: float
    summary: str
    details: Dict[str, Any]
    remediation_task_created: bool
    remediation_task_id: Optional[str] = None

# --- Evidence Schemas ---
class EvidenceCreate(BaseModel):
    name: str
    source: str
    evidence_type: str
    file_path_or_url: Optional[str] = None
    data_payload: Optional[str] = None
    control_ids: List[str] = []
    notes: Optional[str] = None

class EvidenceResponse(BaseModel):
    id: str
    organization_id: str
    name: str
    source: str
    evidence_type: str
    file_path_or_url: Optional[str] = None
    data_payload: Optional[str] = None
    hash_checksum: Optional[str] = None
    status: str
    collected_at: datetime
    verified_at: Optional[datetime] = None
    notes: Optional[str] = None

    class Config:
        from_attributes = True

class EvidenceVerifyRequest(BaseModel):
    status: EvidenceStatus
    notes: Optional[str] = None

# --- Compliance Schemas ---
class ComplianceScoreResponse(BaseModel):
    score: float
    total_controls: int
    passed_controls: int
    partial_controls: int
    failed_controls: int
    not_tested_controls: int
    critical_risks: int
    high_risks: int
    open_remediations: int

class FrameworkCompliance(BaseModel):
    framework_name: str
    version: str
    score: float
    total_requirements: int
    covered_requirements: int

class ComplianceSummaryResponse(BaseModel):
    overall_score: float
    score_metrics: ComplianceScoreResponse
    frameworks: List[FrameworkCompliance]
    recent_events: List[Dict[str, Any]]

# --- Remediation Schemas ---
class RemediationTaskCreate(BaseModel):
    control_id: Optional[str] = None
    title: str
    description: str
    severity: RiskSeverity = RiskSeverity.HIGH
    assignee_id: Optional[str] = None
    due_date: Optional[datetime] = None
    notes: Optional[str] = None

class RemediationUpdate(BaseModel):
    status: Optional[RemediationStatus] = None
    assignee_id: Optional[str] = None
    notes: Optional[str] = None

class RemediationTaskResponse(BaseModel):
    id: str
    organization_id: str
    control_id: Optional[str] = None
    title: str
    description: str
    severity: str
    status: str
    assignee_id: Optional[str] = None
    due_date: Optional[datetime] = None
    created_at: datetime
    resolved_at: Optional[datetime] = None
    notes: Optional[str] = None

    class Config:
        from_attributes = True

# --- Mock Integration Schemas ---
class MockIAMResponse(BaseModel):
    total_users: int = 500
    privileged_users: int = 47
    mfa_enabled: int = 44
    mfa_disabled: int = 3
    inactive_accounts: int = 7

class MockTrainingResponse(BaseModel):
    total_employees: int = 500
    training_completed: int = 450
    training_pending: int = 50

class MockAssetResponse(BaseModel):
    total_servers: int = 120
    patched: int = 110
    unpatched: int = 10
    critical_unpatched: int = 3

# --- Report & Audit Schemas ---
class ReportGenerateRequest(BaseModel):
    title: str = "Enterprise Compliance & Audit Report"
    include_evidence: bool = True
    include_remediations: bool = True

class AuditReportResponse(BaseModel):
    id: str
    organization_id: str
    title: str
    compliance_score: float
    summary_json: str
    created_at: datetime

    class Config:
        from_attributes = True

class AuditLogResponse(BaseModel):
    id: str
    user_id: Optional[str] = None
    user_email: Optional[str] = None
    action: str
    entity_type: str
    entity_id: Optional[str] = None
    details: Optional[str] = None
    timestamp: datetime

    class Config:
        from_attributes = True

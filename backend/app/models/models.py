from sqlalchemy import Column, String, Integer, Float, Boolean, Text, DateTime, ForeignKey, Table, Enum as SQLEnum
from sqlalchemy.orm import relationship
from datetime import datetime
import enum
import uuid
from app.core.database import Base

def generate_uuid():
    return str(uuid.uuid4())

# Enum Definitions
class UserRole(str, enum.Enum):
    ADMIN = "ADMIN"
    COMPLIANCE_MANAGER = "COMPLIANCE_MANAGER"
    AUDITOR = "AUDITOR"
    ANALYST = "ANALYST"
    VIEWER = "VIEWER"

class DocumentStatus(str, enum.Enum):
    UPLOADED = "UPLOADED"
    PROCESSING = "PROCESSING"
    ANALYZED = "ANALYZED"
    FAILED = "FAILED"

class RequirementSeverity(str, enum.Enum):
    LOW = "LOW"
    MEDIUM = "MEDIUM"
    HIGH = "HIGH"
    CRITICAL = "CRITICAL"

class RiskSeverity(str, enum.Enum):
    LOW = "LOW"
    MEDIUM = "MEDIUM"
    HIGH = "HIGH"
    CRITICAL = "CRITICAL"

class RiskStatus(str, enum.Enum):
    OPEN = "OPEN"
    MITIGATED = "MITIGATED"
    ACCEPTED = "ACCEPTED"
    RESOLVED = "RESOLVED"

class ControlType(str, enum.Enum):
    PREVENTIVE = "PREVENTIVE"
    DETECTIVE = "DETECTIVE"
    CORRECTIVE = "CORRECTIVE"

class ControlFrequency(str, enum.Enum):
    DAILY = "DAILY"
    WEEKLY = "WEEKLY"
    MONTHLY = "MONTHLY"
    QUARTERLY = "QUARTERLY"
    ANNUAL = "ANNUAL"
    EVENT_DRIVEN = "EVENT_DRIVEN"

class ControlStatus(str, enum.Enum):
    PASS = "PASS"
    PARTIAL = "PARTIAL"
    FAIL = "FAIL"
    NOT_TESTED = "NOT_TESTED"

class EvidenceStatus(str, enum.Enum):
    VERIFIED = "VERIFIED"
    PARTIAL = "PARTIAL"
    FAILED = "FAILED"
    PENDING = "PENDING"
    EXPIRED = "EXPIRED"

class RemediationStatus(str, enum.Enum):
    OPEN = "OPEN"
    IN_PROGRESS = "IN_PROGRESS"
    RESOLVED = "RESOLVED"
    ACCEPTED_RISK = "ACCEPTED_RISK"
    CLOSED = "CLOSED"

# Many-to-many link tables
risk_controls = Table(
    'risk_controls',
    Base.metadata,
    Column('risk_id', String, ForeignKey('risks.id', ondelete='CASCADE'), primary_key=True),
    Column('control_id', String, ForeignKey('controls.id', ondelete='CASCADE'), primary_key=True)
)

control_requirements = Table(
    'control_requirements',
    Base.metadata,
    Column('control_id', String, ForeignKey('controls.id', ondelete='CASCADE'), primary_key=True),
    Column('requirement_id', String, ForeignKey('requirements.id', ondelete='CASCADE'), primary_key=True)
)

evidence_controls = Table(
    'evidence_controls',
    Base.metadata,
    Column('evidence_id', String, ForeignKey('evidence.id', ondelete='CASCADE'), primary_key=True),
    Column('control_id', String, ForeignKey('controls.id', ondelete='CASCADE'), primary_key=True)
)

framework_requirements = Table(
    'framework_requirements',
    Base.metadata,
    Column('framework_id', String, ForeignKey('frameworks.id', ondelete='CASCADE'), primary_key=True),
    Column('requirement_id', String, ForeignKey('requirements.id', ondelete='CASCADE'), primary_key=True)
)

# Entity 1: User
class User(Base):
    __tablename__ = "users"

    id = Column(String, primary_key=True, default=generate_uuid)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    full_name = Column(String, nullable=False)
    role = Column(String, default=UserRole.ANALYST.value, nullable=False)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    memberships = relationship("OrganizationMember", back_populates="user", cascade="all, delete-orphan")
    remediation_tasks = relationship("RemediationTask", back_populates="assignee")

# Entity 2: Organization
class Organization(Base):
    __tablename__ = "organizations"

    id = Column(String, primary_key=True, default=generate_uuid)
    name = Column(String, nullable=False)
    domain = Column(String, nullable=True)
    industry = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    members = relationship("OrganizationMember", back_populates="organization", cascade="all, delete-orphan")
    documents = relationship("Document", back_populates="organization", cascade="all, delete-orphan")
    risks = relationship("Risk", back_populates="organization", cascade="all, delete-orphan")
    controls = relationship("Control", back_populates="organization", cascade="all, delete-orphan")
    evidence = relationship("Evidence", back_populates="organization", cascade="all, delete-orphan")
    remediation_tasks = relationship("RemediationTask", back_populates="organization", cascade="all, delete-orphan")
    reports = relationship("AuditReport", back_populates="organization", cascade="all, delete-orphan")
    integrations = relationship("Integration", back_populates="organization", cascade="all, delete-orphan")

# Entity 3: OrganizationMember
class OrganizationMember(Base):
    __tablename__ = "organization_members"

    id = Column(String, primary_key=True, default=generate_uuid)
    organization_id = Column(String, ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False)
    user_id = Column(String, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    role = Column(String, default=UserRole.ANALYST.value)

    organization = relationship("Organization", back_populates="members")
    user = relationship("User", back_populates="memberships")

# Entity 4: Document
class Document(Base):
    __tablename__ = "documents"

    id = Column(String, primary_key=True, default=generate_uuid)
    organization_id = Column(String, ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False)
    filename = Column(String, nullable=False)
    file_path = Column(String, nullable=False)
    file_size = Column(Integer, nullable=False)
    status = Column(String, default=DocumentStatus.UPLOADED.value)
    summary = Column(Text, nullable=True)
    error_message = Column(Text, nullable=True)
    uploaded_by_id = Column(String, ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    organization = relationship("Organization", back_populates="documents")
    requirements = relationship("Requirement", back_populates="document", cascade="all, delete-orphan")

# Entity 5: Requirement
class Requirement(Base):
    __tablename__ = "requirements"

    id = Column(String, primary_key=True, default=generate_uuid)
    document_id = Column(String, ForeignKey("documents.id", ondelete="CASCADE"), nullable=False)
    code = Column(String, nullable=True)  # e.g., REQ-001
    title = Column(String, nullable=False)
    description = Column(Text, nullable=False)
    category = Column(String, nullable=False)  # e.g. Access Control, Data Privacy
    source_text = Column(Text, nullable=False)  # Exact quote from policy document
    severity = Column(String, default=RequirementSeverity.MEDIUM.value)
    confidence = Column(Float, default=0.9)  # AI extraction confidence score 0.0 - 1.0
    created_at = Column(DateTime, default=datetime.utcnow)

    document = relationship("Document", back_populates="requirements")
    risks = relationship("Risk", back_populates="requirement")
    controls = relationship("Control", secondary=control_requirements, back_populates="requirements")
    frameworks = relationship("Framework", secondary=framework_requirements, back_populates="requirements")

# Entity 6: Risk
class Risk(Base):
    __tablename__ = "risks"

    id = Column(String, primary_key=True, default=generate_uuid)
    organization_id = Column(String, ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False)
    requirement_id = Column(String, ForeignKey("requirements.id", ondelete="SET NULL"), nullable=True)
    title = Column(String, nullable=False)
    description = Column(Text, nullable=False)
    category = Column(String, nullable=False)
    likelihood = Column(Integer, nullable=False)  # 1 to 5
    impact = Column(Integer, nullable=False)      # 1 to 5
    score = Column(Integer, nullable=False)       # likelihood * impact (1-25)
    severity = Column(String, nullable=False)     # LOW, MEDIUM, HIGH, CRITICAL
    status = Column(String, default=RiskStatus.OPEN.value)
    owner = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    organization = relationship("Organization", back_populates="risks")
    requirement = relationship("Requirement", back_populates="risks")
    controls = relationship("Control", secondary=risk_controls, back_populates="risks")

# Entity 7: Control
class Control(Base):
    __tablename__ = "controls"

    id = Column(String, primary_key=True, default=generate_uuid)
    organization_id = Column(String, ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False)
    code = Column(String, nullable=False)  # e.g. CTL-MFA-01
    name = Column(String, nullable=False)
    description = Column(Text, nullable=False)
    control_type = Column(String, default=ControlType.PREVENTIVE.value)
    frequency = Column(String, default=ControlFrequency.MONTHLY.value)
    owner = Column(String, nullable=True)
    status = Column(String, default=ControlStatus.NOT_TESTED.value)  # PASS, PARTIAL, FAIL, NOT_TESTED
    last_tested_date = Column(DateTime, nullable=True)
    next_test_date = Column(DateTime, nullable=True)
    integration_type = Column(String, nullable=True)  # MOCK_IAM, MOCK_TRAINING, MOCK_ASSETS
    created_at = Column(DateTime, default=datetime.utcnow)

    organization = relationship("Organization", back_populates="controls")
    requirements = relationship("Requirement", secondary=control_requirements, back_populates="controls")
    risks = relationship("Risk", secondary=risk_controls, back_populates="controls")
    evidence = relationship("Evidence", secondary=evidence_controls, back_populates="controls")
    assessments = relationship("Assessment", back_populates="control", cascade="all, delete-orphan")
    remediation_tasks = relationship("RemediationTask", back_populates="control")

# Entity 8: Evidence
class Evidence(Base):
    __tablename__ = "evidence"

    id = Column(String, primary_key=True, default=generate_uuid)
    organization_id = Column(String, ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False)
    name = Column(String, nullable=False)
    source = Column(String, nullable=False)  # e.g., Mock IAM API, Azure AD Export, File Upload
    evidence_type = Column(String, nullable=False)  # API_RESPONSE, CSV, PDF, SCREENSHOT, JSON
    file_path_or_url = Column(String, nullable=True)
    data_payload = Column(Text, nullable=True)  # Store JSON evidence data if applicable
    hash_checksum = Column(String, nullable=True)
    status = Column(String, default=EvidenceStatus.PENDING.value)
    collected_at = Column(DateTime, default=datetime.utcnow)
    verified_at = Column(DateTime, nullable=True)
    notes = Column(Text, nullable=True)

    organization = relationship("Organization", back_populates="evidence")
    controls = relationship("Control", secondary=evidence_controls, back_populates="evidence")

# Entity 9: Framework
class Framework(Base):
    __tablename__ = "frameworks"

    id = Column(String, primary_key=True, default=generate_uuid)
    name = Column(String, unique=True, nullable=False)  # ISO 27001, SOC 2, GDPR, HIPAA
    version = Column(String, nullable=False)
    description = Column(Text, nullable=True)

    requirements = relationship("Requirement", secondary=framework_requirements, back_populates="frameworks")

# Entity 10: Assessment (Control Testing History)
class Assessment(Base):
    __tablename__ = "assessments"

    id = Column(String, primary_key=True, default=generate_uuid)
    control_id = Column(String, ForeignKey("controls.id", ondelete="CASCADE"), nullable=False)
    status = Column(String, nullable=False)  # PASS, PARTIAL, FAIL
    score_percentage = Column(Float, nullable=False)
    summary = Column(Text, nullable=False)
    details_json = Column(Text, nullable=True)
    tested_at = Column(DateTime, default=datetime.utcnow)
    tested_by_id = Column(String, ForeignKey("users.id"), nullable=True)

    control = relationship("Control", back_populates="assessments")

# Entity 11: RemediationTask
class RemediationTask(Base):
    __tablename__ = "remediation_tasks"

    id = Column(String, primary_key=True, default=generate_uuid)
    organization_id = Column(String, ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False)
    control_id = Column(String, ForeignKey("controls.id", ondelete="SET NULL"), nullable=True)
    title = Column(String, nullable=False)
    description = Column(Text, nullable=False)
    severity = Column(String, default=RiskSeverity.HIGH.value)
    status = Column(String, default=RemediationStatus.OPEN.value)
    assignee_id = Column(String, ForeignKey("users.id"), nullable=True)
    due_date = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    resolved_at = Column(DateTime, nullable=True)
    notes = Column(Text, nullable=True)

    organization = relationship("Organization", back_populates="remediation_tasks")
    control = relationship("Control", back_populates="remediation_tasks")
    assignee = relationship("User", back_populates="remediation_tasks")

# Entity 12: Notification
class Notification(Base):
    __tablename__ = "notifications"

    id = Column(String, primary_key=True, default=generate_uuid)
    user_id = Column(String, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    title = Column(String, nullable=False)
    message = Column(Text, nullable=False)
    is_read = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)

# Entity 13: AuditLog
class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(String, primary_key=True, default=generate_uuid)
    user_id = Column(String, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    user_email = Column(String, nullable=True)
    action = Column(String, nullable=False)  # DOCUMENT_UPLOADED, CONTROL_TESTED, REMEDIATION_CREATED, etc.
    entity_type = Column(String, nullable=False)  # Document, Control, Risk, Remediation, etc.
    entity_id = Column(String, nullable=True)
    details = Column(Text, nullable=True)
    previous_state = Column(Text, nullable=True)
    new_state = Column(Text, nullable=True)
    timestamp = Column(DateTime, default=datetime.utcnow)

# Entity 14: AuditReport
class AuditReport(Base):
    __tablename__ = "audit_reports"

    id = Column(String, primary_key=True, default=generate_uuid)
    organization_id = Column(String, ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False)
    title = Column(String, nullable=False)
    generated_by_id = Column(String, ForeignKey("users.id"), nullable=True)
    compliance_score = Column(Float, nullable=False)
    summary_json = Column(Text, nullable=False)  # Store serialized JSON summary
    created_at = Column(DateTime, default=datetime.utcnow)

    organization = relationship("Organization", back_populates="reports")

# Entity 15: Integration
class Integration(Base):
    __tablename__ = "integrations"

    id = Column(String, primary_key=True, default=generate_uuid)
    organization_id = Column(String, ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False)
    name = Column(String, nullable=False)  # Mock IAM, Mock Training, Mock Assets
    provider_type = Column(String, nullable=False)
    is_active = Column(Boolean, default=True)
    last_sync = Column(DateTime, nullable=True)
    config_json = Column(Text, nullable=True)

    organization = relationship("Organization", back_populates="integrations")

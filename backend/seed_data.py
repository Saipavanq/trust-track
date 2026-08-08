from datetime import datetime, timedelta
import json
import os
from app.core.database import SessionLocal, engine, Base
from app.core.security import get_password_hash
from app.models.models import (
    User, UserRole, Organization, OrganizationMember, Document, DocumentStatus,
    Requirement, Risk, RiskSeverity, Control, ControlStatus, Evidence, EvidenceStatus,
    Framework, RemediationTask, RemediationStatus, AuditLog, AuditReport, Integration
)
from app.services.risk_engine import risk_engine
from app.services.compliance_engine import compliance_engine
from generate_sample_pdf import create_sample_policy_pdf

def seed():
    os.makedirs("uploaded_documents", exist_ok=True)
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)

    db = SessionLocal()

    # 1. Organization
    org = Organization(
        name="Enterprise Global Corp",
        domain="enterpriseglobal.com",
        industry="Cloud Financial Technology"
    )
    db.add(org)
    db.commit()
    db.refresh(org)

    # 2. Users
    pwd_hash = get_password_hash("password123")
    admin_user = User(email="admin@enterprise.com", hashed_password=pwd_hash, full_name="Sarah Connor (CISO)", role=UserRole.ADMIN.value)
    mgr_user = User(email="compliance@enterprise.com", hashed_password=pwd_hash, full_name="Alex Vance (Compliance Lead)", role=UserRole.COMPLIANCE_MANAGER.value)
    auditor_user = User(email="auditor@enterprise.com", hashed_password=pwd_hash, full_name="David Miller (External Auditor)", role=UserRole.AUDITOR.value)
    analyst_user = User(email="analyst@enterprise.com", hashed_password=pwd_hash, full_name="Elena Rostova (SecOps Analyst)", role=UserRole.ANALYST.value)

    db.add_all([admin_user, mgr_user, auditor_user, analyst_user])
    db.commit()

    for u in [admin_user, mgr_user, auditor_user, analyst_user]:
        db.add(OrganizationMember(organization_id=org.id, user_id=u.id, role=u.role))
    db.commit()

    # 3. Frameworks
    iso27001 = Framework(name="ISO 27001", version="2022", description="Information Security Management Standard")
    soc2 = Framework(name="SOC 2 Type II", version="2023", description="Trust Services Criteria (Security, Availability, Confidentiality)")
    gdpr = Framework(name="GDPR", version="2018", description="General Data Protection Regulation")
    db.add_all([iso27001, soc2, gdpr])
    db.commit()

    # 4. Generate sample PDF file & Document entity
    create_sample_policy_pdf("uploaded_documents/Security_Access_Control_Policy.pdf")
    create_sample_policy_pdf("uploaded_documents/Data_Protection_and_Privacy_Policy.pdf")
    create_sample_policy_pdf("uploaded_documents/Incident_Response_Plan_2026.pdf")

    doc1 = Document(
        organization_id=org.id,
        filename="Security_Access_Control_Policy.pdf",
        file_path="uploaded_documents/Security_Access_Control_Policy.pdf",
        file_size=1048576,
        status=DocumentStatus.ANALYZED.value,
        summary="Corporate Access Control and Multi-Factor Authentication Policy detailing mandatory hardware MFA, account lockout, and quarterly identity reviews.",
        uploaded_by_id=admin_user.id
    )
    doc2 = Document(
        organization_id=org.id,
        filename="Data_Protection_and_Privacy_Policy.pdf",
        file_path="uploaded_documents/Data_Protection_and_Privacy_Policy.pdf",
        file_size=824000,
        status=DocumentStatus.ANALYZED.value,
        summary="Data Protection Policy mandating AES-256 encryption at rest, KMS key rotation, and GDPR personal data retention schedules.",
        uploaded_by_id=mgr_user.id
    )
    doc3 = Document(
        organization_id=org.id,
        filename="Incident_Response_Plan_2026.pdf",
        file_path="uploaded_documents/Incident_Response_Plan_2026.pdf",
        file_size=650000,
        status=DocumentStatus.ANALYZED.value,
        summary="Incident Response Plan specifying 1-hour breach escalation SLAs, SIEM integration, and quarterly tabletop drills.",
        uploaded_by_id=admin_user.id
    )
    db.add_all([doc1, doc2, doc3])
    db.commit()

    # 5. Requirements, Risks & Controls Data Seed
    seed_requirements_data = [
        {
            "doc": doc1,
            "code": "REQ-001",
            "title": "Privileged Account Multi-Factor Authentication",
            "category": "Access Control",
            "source": "Section 1.1: All administrative and privileged access to cloud servers, databases, and core infrastructure must strictly require hardware-based or push-notification Multi-Factor Authentication (MFA).",
            "sev": "CRITICAL",
            "risk_title": "Unauthorized Privileged Cloud Access",
            "risk_desc": "Lack of MFA on administrator accounts exposes infrastructure to credential compromise and unauthorized control.",
            "l": 4, "i": 5,
            "ctl_code": "CTL-IAM-01",
            "ctl_name": "MFA Enforcement for Privileged Accounts",
            "ctl_desc": "Enforce hardware or authenticator app MFA for all privileged cloud identity accounts.",
            "ctl_type": "PREVENTIVE",
            "ctl_status": ControlStatus.PARTIAL.value,
            "integ": "MOCK_IAM"
        },
        {
            "doc": doc1,
            "code": "REQ-002",
            "title": "Inactive User Account Automatic Termination",
            "category": "Access Control",
            "source": "Section 1.2: Inactive user accounts exceeding 30 days without login activity must be automatically disabled.",
            "sev": "HIGH",
            "risk_title": "Stale Account Unauthorized Persistence",
            "risk_desc": "Unmonitored inactive employee accounts provide backdoor vectors for former personnel or attackers.",
            "l": 3, "i": 4,
            "ctl_code": "CTL-IAM-02",
            "ctl_name": "Automated 30-Day Inactive Account Disabling",
            "ctl_desc": "Schedule nightly Identity Provider sync to deactivate user profiles idle >30 days.",
            "ctl_type": "PREVENTIVE",
            "ctl_status": ControlStatus.PASS.value,
            "integ": "MOCK_IAM"
        },
        {
            "doc": doc1,
            "code": "REQ-003",
            "title": "Annual Employee Security Awareness Training",
            "category": "Human Resources Security",
            "source": "Section 2.1: All personnel must complete the annual Security Awareness Training within 30 days of employment and renew annually.",
            "sev": "HIGH",
            "risk_title": "Employee Phishing & Social Engineering Exposure",
            "risk_desc": "Untrained employees increase vulnerability to targeted spear-phishing and malware execution.",
            "l": 4, "i": 4,
            "ctl_code": "CTL-HRS-01",
            "ctl_name": "Security Awareness Training Tracking",
            "ctl_desc": "Verify 100% employee course completion via Learning Management System (LMS).",
            "ctl_type": "PREVENTIVE",
            "ctl_status": ControlStatus.PARTIAL.value,
            "integ": "MOCK_TRAINING"
        },
        {
            "doc": doc2,
            "code": "REQ-004",
            "title": "Database Storage AES-256 Encryption at Rest",
            "category": "Data Protection",
            "source": "Section 4.1: All production databases, cloud storage buckets, and automated daily backups must use AES-256 disk encryption.",
            "sev": "CRITICAL",
            "risk_title": "Sensitive Customer Data Exposure via Unencrypted Disks",
            "risk_desc": "Breached raw disk volumes without encryption compromise confidential customer PII.",
            "l": 3, "i": 5,
            "ctl_code": "CTL-DAT-01",
            "ctl_name": "AES-256 Disk Encryption Engine",
            "ctl_desc": "Enable AWS KMS / GCP Cloud KMS AES-256 encryption across all relational and block storage volumes.",
            "ctl_type": "PREVENTIVE",
            "ctl_status": ControlStatus.PASS.value,
            "integ": None
        },
        {
            "doc": doc2,
            "code": "REQ-005",
            "title": "Vulnerability Remediation & Patching Timeline",
            "category": "Asset & Patch Management",
            "source": "Section 3.1: All production servers and Linux workloads must apply critical OS security patches within 14 calendar days of vendor release.",
            "sev": "CRITICAL",
            "risk_title": "Exploitation of Unpatched OS Vulnerabilities",
            "risk_desc": "Publicly known CVE vulnerabilities on unpatched web servers allow remote code execution.",
            "l": 4, "i": 5,
            "ctl_code": "CTL-AST-01",
            "ctl_name": "14-Day Critical Patch Management Verification",
            "ctl_desc": "Scan production server fleet weekly and auto-patch critical Linux kernel vulnerabilities.",
            "ctl_type": "PREVENTIVE",
            "ctl_status": ControlStatus.FAIL.value,
            "integ": "MOCK_ASSETS"
        },
        {
            "doc": doc3,
            "code": "REQ-006",
            "title": "1-Hour Breach Escalation SLA",
            "category": "Incident Response",
            "source": "Section 5.1: Security breaches or suspected data loss incidents must be reported to SecOps IR team within 1 hour of discovery.",
            "sev": "HIGH",
            "risk_title": "Delayed Breach Containment",
            "risk_desc": "Slow escalation allows lateral attacker movement and increases data exfiltration volume.",
            "l": 3, "i": 4,
            "ctl_code": "CTL-INC-01",
            "ctl_name": "Automated SIEM Escalation Alerts",
            "ctl_desc": "Route high-severity SIEM security anomalies directly to SecOps PagerDuty rotation within 15 minutes.",
            "ctl_type": "DETECTIVE",
            "ctl_status": ControlStatus.PASS.value,
            "integ": None
        }
    ]

    for item in seed_requirements_data:
        req = Requirement(
            document_id=item["doc"].id,
            code=item["code"],
            title=item["title"],
            category=item["category"],
            description=f"Mandatory requirement: {item['title']}",
            source_text=item["source"],
            severity=item["sev"],
            confidence=0.96
        )
        db.add(req)
        db.commit()
        db.refresh(req)

        iso27001.requirements.append(req)
        soc2.requirements.append(req)
        if "Data" in item["category"]:
            gdpr.requirements.append(req)
        db.commit()

        score, sev = risk_engine.calculate_risk(item["l"], item["i"])
        risk = Risk(
            organization_id=org.id,
            requirement_id=req.id,
            title=item["risk_title"],
            description=item["risk_desc"],
            category=item["category"],
            likelihood=item["l"],
            impact=item["i"],
            score=score,
            severity=sev,
            status="OPEN",
            owner="Security Team"
        )
        db.add(risk)
        db.commit()
        db.refresh(risk)

        ctl = Control(
            organization_id=org.id,
            code=item["ctl_code"],
            name=item["ctl_name"],
            description=item["ctl_desc"],
            control_type=item["ctl_type"],
            frequency="MONTHLY",
            owner="SecOps Lead",
            status=item["ctl_status"],
            last_tested_date=datetime.utcnow() - timedelta(days=2),
            integration_type=item["integ"]
        )
        db.add(ctl)
        db.commit()
        db.refresh(ctl)

        ctl.requirements.append(req)
        ctl.risks.append(risk)
        db.commit()

    # 6. Evidence Items Seed (15 evidence artifacts)
    all_controls = db.query(Control).all()
    evidence_types = ["API_RESPONSE", "CSV_EXPORT", "PDF_REPORT", "SYSTEM_LOG", "SCREENSHOT"]
    
    for idx in range(1, 16):
        ev_status = EvidenceStatus.VERIFIED.value if idx % 2 == 0 else EvidenceStatus.PARTIAL.value
        ev = Evidence(
            organization_id=org.id,
            name=f"Compliance Audit Artifact #{idx:03d} - System Verification Report",
            source="Automated Connector / Azure AD / Okta",
            evidence_type=evidence_types[idx % len(evidence_types)],
            file_path_or_url=f"/evidence/artifacts/proof_item_{idx:03d}.json",
            data_payload=json.dumps({"verified_at": str(datetime.utcnow()), "pass_score": 90 + idx}),
            status=ev_status,
            collected_at=datetime.utcnow() - timedelta(days=idx),
            verified_at=datetime.utcnow() - timedelta(days=idx - 1),
            notes=f"Automated verification log verified by TrustGuard Evidence Engine."
        )
        db.add(ev)
        db.commit()
        db.refresh(ev)

        # Link to control
        if all_controls:
            ev.controls.append(all_controls[idx % len(all_controls)])
            db.commit()

    # 7. Remediation Tasks (Auto created for PARTIAL and FAIL controls)
    partial_fail_controls = db.query(Control).filter(Control.status.in_(["PARTIAL", "FAIL"])).all()
    for ctl in partial_fail_controls:
        rem_sev = RiskSeverity.CRITICAL.value if ctl.status == "FAIL" else RiskSeverity.HIGH.value
        task = RemediationTask(
            organization_id=org.id,
            control_id=ctl.id,
            title=f"Enforce Compliance for Control {ctl.code} ({ctl.name})",
            description=f"Control state is currently '{ctl.status}'. Action item: Remediate non-compliant assets and re-test control.",
            severity=rem_sev,
            status=RemediationStatus.OPEN.value,
            assignee_id=analyst_user.id,
            due_date=datetime.utcnow() + timedelta(days=5),
            notes="Auto-spawned by TrustGuard Remediation Engine."
        )
        db.add(task)
    db.commit()

    # 8. Audit Logs
    audit_events = [
        ("DOCUMENT_UPLOADED", "Document", "Uploaded Security_Access_Control_Policy.pdf"),
        ("DOCUMENT_ANALYZED", "Document", "AI Extracted 6 requirements, 6 risks, 6 controls"),
        ("CONTROL_TESTED", "Control", "Automated test on CTL-IAM-01 returned status PARTIAL (93.6%)"),
        ("CONTROL_TESTED", "Control", "Automated test on CTL-AST-01 returned status FAIL (Critical unpatched servers detected)"),
        ("REMEDIATION_CREATED", "RemediationTask", "Auto-created Remediation Task for CTL-AST-01"),
        ("EVIDENCE_VERIFIED", "Evidence", "Verified compliance artifact #002")
    ]
    for action, etype, details in audit_events:
        db.add(AuditLog(
            user_id=admin_user.id,
            user_email=admin_user.email,
            action=action,
            entity_type=etype,
            details=details,
            timestamp=datetime.utcnow() - timedelta(hours=len(details))
        ))
    db.commit()

    # 9. Integrations Seed
    db.add(Integration(organization_id=org.id, name="Okta IAM Connector", provider_type="MOCK_IAM", is_active=True, last_sync=datetime.utcnow()))
    db.add(Integration(organization_id=org.id, name="KnowBe4 LMS Connector", provider_type="MOCK_TRAINING", is_active=True, last_sync=datetime.utcnow()))
    db.add(Integration(organization_id=org.id, name="Qualys Asset Scanner Connector", provider_type="MOCK_ASSETS", is_active=True, last_sync=datetime.utcnow()))
    db.commit()

    print("Successfully seeded TrustGuard GRC Database with demo organization, users, documents, risks, controls, evidence, and remediation tasks!")
    db.close()

if __name__ == "__main__":
    seed()

import json
from datetime import datetime
from sqlalchemy.orm import Session
from app.models.models import AuditReport, Organization, Document, Requirement, Risk, Control, Evidence, RemediationTask
from app.services.compliance_engine import compliance_engine

class ReportService:
    @staticmethod
    def generate_report(db: Session, organization_id: str, title: str, user_id: str = None) -> AuditReport:
        """
        Generates a comprehensive audit report summarizing organizational GRC posture.
        """
        org = db.query(Organization).filter(Organization.id == organization_id).first()
        score_data = compliance_engine.calculate_compliance_score(db, organization_id)
        framework_data = compliance_engine.get_framework_compliance(db, organization_id)
        
        docs = db.query(Document).filter(Document.organization_id == organization_id).all()
        reqs = db.query(Requirement).join(Document).filter(Document.organization_id == organization_id).all()
        risks = db.query(Risk).filter(Risk.organization_id == organization_id).all()
        controls = db.query(Control).filter(Control.organization_id == organization_id).all()
        remediations = db.query(RemediationTask).filter(RemediationTask.organization_id == organization_id).all()
        evidence_items = db.query(Evidence).filter(Evidence.organization_id == organization_id).all()

        summary_data = {
            "organization_name": org.name if org else "Enterprise Organization",
            "generated_at": datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S UTC"),
            "compliance_score": score_data.score,
            "metrics": {
                "total_documents": len(docs),
                "total_requirements": len(reqs),
                "total_risks": len(risks),
                "critical_risks": score_data.critical_risks,
                "high_risks": score_data.high_risks,
                "total_controls": score_data.total_controls,
                "passed_controls": score_data.passed_controls,
                "partial_controls": score_data.partial_controls,
                "failed_controls": score_data.failed_controls,
                "not_tested_controls": score_data.not_tested_controls,
                "total_evidence_items": len(evidence_items),
                "open_remediation_tasks": score_data.open_remediations
            },
            "frameworks": [f.model_dump() for f in framework_data],
            "failed_controls": [
                {
                    "code": c.code,
                    "name": c.name,
                    "status": c.status,
                    "owner": c.owner,
                    "last_tested": c.last_tested_date.strftime("%Y-%m-%d") if c.last_tested_date else "Never"
                }
                for c in controls if c.status in ["FAIL", "PARTIAL"]
            ],
            "open_remediations": [
                {
                    "title": r.title,
                    "severity": r.severity,
                    "status": r.status,
                    "due_date": r.due_date.strftime("%Y-%m-%d") if r.due_date else "N/A"
                }
                for r in remediations if r.status in ["OPEN", "IN_PROGRESS"]
            ],
            "executive_conclusion": f"TrustGuard Continuous GRC Platform evaluated {len(controls)} controls across policy documents. Overall organizational compliance posture stands at {score_data.score}%. Continuous verification identified {score_data.failed_controls} failed controls and {score_data.partial_controls} partially compliant controls requiring active remediation."
        }

        report = AuditReport(
            organization_id=organization_id,
            title=title,
            generated_by_id=user_id,
            compliance_score=score_data.score,
            summary_json=json.dumps(summary_data)
        )
        db.add(report)
        db.commit()
        db.refresh(report)
        return report

report_service = ReportService()

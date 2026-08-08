from sqlalchemy.orm import Session
from app.models.models import Control, Risk, RemediationTask, ControlStatus, RiskSeverity, RemediationStatus, Framework
from app.schemas.schemas import ComplianceScoreResponse, ComplianceSummaryResponse, FrameworkCompliance

class ComplianceEngine:
    @staticmethod
    def calculate_compliance_score(db: Session, organization_id: str) -> ComplianceScoreResponse:
        """
        Calculates deterministic compliance score based on formula:
        Compliance Score = (Passed + Partial * 0.5) / Total * 100
        """
        controls = db.query(Control).filter(Control.organization_id == organization_id).all()
        total_controls = len(controls)

        if total_controls == 0:
            return ComplianceScoreResponse(
                score=100.0,
                total_controls=0,
                passed_controls=0,
                partial_controls=0,
                failed_controls=0,
                not_tested_controls=0,
                critical_risks=0,
                high_risks=0,
                open_remediations=0
            )

        passed = sum(1 for c in controls if c.status == ControlStatus.PASS.value)
        partial = sum(1 for c in controls if c.status == ControlStatus.PARTIAL.value)
        failed = sum(1 for c in controls if c.status == ControlStatus.FAIL.value)
        not_tested = sum(1 for c in controls if c.status == ControlStatus.NOT_TESTED.value)

        # Formula: (Passed + Partial * 0.5) / Total * 100
        score = round(((passed + (partial * 0.5)) / total_controls) * 100, 1)

        # Risk metrics
        critical_risks = db.query(Risk).filter(
            Risk.organization_id == organization_id,
            Risk.severity == RiskSeverity.CRITICAL.value
        ).count()

        high_risks = db.query(Risk).filter(
            Risk.organization_id == organization_id,
            Risk.severity == RiskSeverity.HIGH.value
        ).count()

        # Remediation metrics
        open_remediations = db.query(RemediationTask).filter(
            RemediationTask.organization_id == organization_id,
            RemediationTask.status.in_([RemediationStatus.OPEN.value, RemediationStatus.IN_PROGRESS.value])
        ).count()

        return ComplianceScoreResponse(
            score=score,
            total_controls=total_controls,
            passed_controls=passed,
            partial_controls=partial,
            failed_controls=failed,
            not_tested_controls=not_tested,
            critical_risks=critical_risks,
            high_risks=high_risks,
            open_remediations=open_remediations
        )

    @staticmethod
    def get_framework_compliance(db: Session, organization_id: str) -> list[FrameworkCompliance]:
        """
        Calculates compliance coverage per regulatory framework (e.g. ISO 27001, SOC 2, GDPR).
        """
        frameworks = db.query(Framework).all()
        results = []

        for fw in frameworks:
            reqs = fw.requirements
            total_reqs = len(reqs)
            covered_reqs = 0

            for req in reqs:
                # Check if requirement has at least one PASS or PARTIAL control
                if any(c.status in [ControlStatus.PASS.value, ControlStatus.PARTIAL.value] for c in req.controls):
                    covered_reqs += 1

            fw_score = round((covered_reqs / total_reqs * 100), 1) if total_reqs > 0 else 100.0

            results.append(FrameworkCompliance(
                framework_name=fw.name,
                version=fw.version,
                score=fw_score,
                total_requirements=total_reqs,
                covered_requirements=covered_reqs
            ))

        return results

compliance_engine = ComplianceEngine()

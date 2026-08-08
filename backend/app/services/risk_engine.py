from app.models.models import RiskSeverity

class RiskEngine:
    @staticmethod
    def calculate_risk(likelihood: int, impact: int) -> tuple[int, str]:
        """
        Calculates Risk Score = Likelihood * Impact.
        Maps score to Risk Severity:
          1 - 4   => LOW
          5 - 9   => MEDIUM
          10 - 16 => HIGH
          17 - 25 => CRITICAL
        Returns: (score, severity_str)
        """
        # Constrain input parameters between 1 and 5
        l = max(1, min(5, likelihood))
        i = max(1, min(5, impact))
        score = l * i

        if score >= 17:
            severity = RiskSeverity.CRITICAL.value
        elif score >= 10:
            severity = RiskSeverity.HIGH.value
        elif score >= 5:
            severity = RiskSeverity.MEDIUM.value
        else:
            severity = RiskSeverity.LOW.value

        return score, severity

risk_engine = RiskEngine()

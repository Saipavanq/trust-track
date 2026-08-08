import os
import fitz  # PyMuPDF

def create_sample_policy_pdf(filename="uploaded_documents/Security_Access_Control_Policy.pdf"):
    os.makedirs(os.path.dirname(filename) or ".", exist_ok=True)
    doc = fitz.open()
    page = doc.new_page()
    
    content = """GLOBAL ENTERPRISE INC. — CORPORATE INFORMATION SECURITY POLICY
Version 3.4 | Classification: INTERNAL COMPLIANCE MANDATE

SECTION 1: ACCESS CONTROL & MULTI-FACTOR AUTHENTICATION (MFA)
1.1 Privileged Identity Management: All administrative and root access to cloud servers, databases, and core infrastructure must strictly require hardware-based or push-notification Multi-Factor Authentication (MFA). Password-only access is explicitly forbidden.
1.2 Account Lifecycle: Inactive user accounts exceeding 30 days without activity must be automatically disabled.

SECTION 2: HUMAN RESOURCES & SECURITY AWARENESS
2.1 Employee Onboarding & Annual Training: All personnel, full-time employees, and contractors must complete the annual Security Awareness Training within 30 days of employment and renew certification annually.

SECTION 3: ASSET & VULNERABILITY MANAGEMENT
3.1 Operating System Patching: All production servers and Linux workloads must apply critical OS security patches within 14 calendar days of vendor release. Unpatched critical vulnerabilities must be escalated to the CISO.

SECTION 4: DATA ENCRYPTION STANDARDS
4.1 Data at Rest: All production databases, cloud bucket storage, and daily automated database backups must use AES-256 bit disk encryption with automated KMS key rotation every 90 days.

SECTION 5: INCIDENT RESPONSE & DRILLS
5.1 Escalation Protocols: Security breaches or suspected data loss incidents must be reported to the SecOps Incident Response team within 1 hour of discovery. The team must conduct quarterly tabletop incident response simulation exercises.
"""

    rect = fitz.Rect(50, 50, 550, 800)
    page.insert_textbox(rect, content, fontsize=11, fontname="helv")
    doc.save(filename)
    doc.close()
    print(f"Sample PDF successfully generated: {filename}")

if __name__ == "__main__":
    create_sample_policy_pdf()

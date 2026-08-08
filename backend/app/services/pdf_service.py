import fitz  # PyMuPDF
from fastapi import HTTPException

class PDFService:
    @staticmethod
    def extract_text_from_pdf(file_path: str) -> str:
        """
        Extracts all clean text from a PDF file using PyMuPDF (fitz).
        """
        try:
            doc = fitz.open(file_path)
            full_text = []
            for page_num in range(len(doc)):
                page = doc[page_num]
                text = page.get_text("text")
                if text.strip():
                    full_text.append(f"--- Page {page_num + 1} ---\n" + text.strip())
            doc.close()
            extracted = "\n\n".join(full_text)
            if not extracted.strip():
                raise HTTPException(status_code=400, detail="Uploaded PDF contains no extractable text.")
            return extracted
        except Exception as e:
            raise HTTPException(status_code=400, detail=f"Failed to parse PDF document: {str(e)}")

pdf_service = PDFService()

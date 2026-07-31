from PIL import Image
from backend.app.utils.logger import logger

class OCRService:
    @staticmethod
    def extract_text_from_image(image_path: str) -> str:
        """Extracts text from an image file using Tesseract OCR."""
        try:
            import pytesseract
            img = Image.open(image_path)
            extracted_text = pytesseract.image_to_string(img)
            text = extracted_text.strip()
            if not text:
                logger.info(f"OCR completed for {image_path} but returned empty text.")
                return "[Image uploaded: No readable text detected by OCR engine]"
            return text
        except Exception as e:
            logger.warning(f"OCR processing failed or Tesseract binary not found ({e}).")
            return f"[Image document attached: OCR processing unformatted image context]"

ocr_service = OCRService()

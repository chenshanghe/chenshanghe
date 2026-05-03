import numpy as np
from PIL import Image
from paddleocr import PaddleOCR
from invoice_parser import parse_invoice_fields

# Initialize once at startup (models are loaded into memory)
_ocr = None


def get_ocr():
    global _ocr
    if _ocr is None:
        _ocr = PaddleOCR(use_angle_cls=True, lang="ch", show_log=False)
    return _ocr


def process_invoice(file_path: str, content_type: str) -> dict:
    if content_type == "application/pdf":
        from pdf2image import convert_from_path
        pages = convert_from_path(file_path, dpi=200)
        img = np.array(pages[0].convert("RGB"))
    else:
        img = np.array(Image.open(file_path).convert("RGB"))

    ocr = get_ocr()
    result = ocr.ocr(img, cls=True)
    return parse_invoice_fields(result)

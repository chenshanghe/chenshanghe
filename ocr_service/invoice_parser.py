import re
from typing import Optional


# --- helpers ---

def _clean_amount(s: Optional[str]) -> Optional[float]:
    if not s:
        return None
    s = re.sub(r"[,，￥¥\s]", "", s)
    try:
        return float(s)
    except ValueError:
        return None


def _normalize_date(s: Optional[str]) -> Optional[str]:
    if not s:
        return None
    m = re.search(r"(\d{4})[年\-/](\d{1,2})[月\-/](\d{1,2})", s)
    if m:
        y, mo, d = m.group(1), m.group(2).zfill(2), m.group(3).zfill(2)
        return f"{y}-{mo}-{d}"
    return s


def _flatten_text(ocr_result) -> str:
    """Flatten PaddleOCR result into a single string with newlines."""
    lines = []
    if ocr_result:
        for page in ocr_result:
            if page:
                for item in page:
                    if item and len(item) >= 2:
                        text_info = item[1]
                        if isinstance(text_info, (list, tuple)) and len(text_info) >= 1:
                            lines.append(str(text_info[0]))
    return "\n".join(lines)


FIELD_PATTERNS = {
    "invoiceType":   r"(增值税(?:专用|普通|电子普通|电子专用)发票)",
    "invoiceCode":   r"发票代码[：:\s]*([0-9]{10,12})",
    "invoiceNumber": r"发票号码[：:\s]*([0-9]{8})",
    "invoiceDate":   r"开票日期[：:\s]*(\d{4}年\d{1,2}月\d{1,2}日|\d{4}-\d{2}-\d{2})",
    "checkCode":     r"校验码[：:\s]*([0-9\s]{20,})",
    "vendorName":    r"(?:销售方|卖方)\s*名称[：:\s]*(.+?)(?:\n|纳税)",
    "vendorTaxId":   r"(?:销售方|卖方).*?纳税人识别号[：:\s]*([A-Z0-9]{15,20})",
    "vendorAddress": r"(?:销售方|卖方).*?地址[、，,]?\s*电话[：:\s]*(.+?)(?:\n|开户)",
    "vendorBank":    r"(?:销售方|卖方).*?开户行[及和]?账号[：:\s]*(.+?)(?:\n|$)",
    "buyerName":     r"(?:购买方|买方)\s*名称[：:\s]*(.+?)(?:\n|纳税)",
    "buyerTaxId":    r"(?:购买方|买方).*?纳税人识别号[：:\s]*([A-Z0-9]{15,20})",
    "buyerAddress":  r"(?:购买方|买方).*?地址[、，,]?\s*电话[：:\s]*(.+?)(?:\n|开户)",
    "buyerBank":     r"(?:购买方|买方).*?开户行[及和]?账号[：:\s]*(.+?)(?:\n|$)",
    "taxRate":       r"税\s*率[：:\s]*(\d{1,2}%)",
    "subtotal":      r"合\s*计\s*[￥¥]?\s*([0-9,，.]+)\s*[￥¥]?\s*[0-9,，.]+",
    "taxAmount":     r"(?:合计)?税\s*额\s*[￥¥]?\s*([0-9,，.]+)",
    "totalAmount":   r"(?:价税合计|合计)[（(]小写[）)][￥¥\s]*([0-9,，.]+)",
    "remarks":       r"备\s*注[：:\s]*(.+?)(?:\n|$)",
}


def parse_invoice_fields(ocr_result) -> dict:
    text = _flatten_text(ocr_result)

    fields: dict = {}
    for key, pattern in FIELD_PATTERNS.items():
        m = re.search(pattern, text, re.IGNORECASE | re.DOTALL)
        fields[key] = m.group(1).strip() if m else None

    # Normalize
    fields["invoiceDate"] = _normalize_date(fields.get("invoiceDate"))
    for amt in ("subtotal", "taxAmount", "totalAmount"):
        fields[amt] = _clean_amount(fields.get(amt))

    # Extract line items from tabular rows
    fields["lineItems"] = _extract_line_items(text)
    fields["rawText"] = text

    return fields


def _extract_line_items(text: str) -> list:
    """
    Try to extract line items between the header row and the subtotal row.
    Each item line typically looks like: name  spec  unit  qty  price  amount  taxRate  taxAmount
    """
    items = []
    # Find content between 货物 header and 合计
    block_m = re.search(
        r"货物[或和].*?名称.+?\n(.+?)合\s*计",
        text,
        re.DOTALL | re.IGNORECASE,
    )
    if not block_m:
        return items

    block = block_m.group(1)
    for line in block.strip().splitlines():
        line = line.strip()
        if not line or re.match(r"^[*＊]+", line):
            continue
        parts = re.split(r"\s{2,}", line)
        if len(parts) < 2:
            continue
        item: dict = {"name": parts[0]}
        if len(parts) > 1:
            item["specification"] = parts[1] if len(parts) > 1 else None
            item["unit"] = parts[2] if len(parts) > 2 else None
            item["quantity"] = _clean_amount(parts[3]) if len(parts) > 3 else None
            item["unitPrice"] = _clean_amount(parts[4]) if len(parts) > 4 else None
            item["amount"] = _clean_amount(parts[5]) if len(parts) > 5 else None
            item["taxRate"] = parts[6] if len(parts) > 6 else None
            item["taxAmount"] = _clean_amount(parts[7]) if len(parts) > 7 else None
        items.append(item)
    return items

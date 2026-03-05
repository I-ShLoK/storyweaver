from __future__ import annotations

from typing import List


def parse_content(raw_text: str) -> List[str]:
    """
    Very simple parser that splits content into sections.
    In a real system, this would use PDF/Docx parsing and section detection.
    """
    paragraphs = [p.strip() for p in raw_text.split("\n\n") if p.strip()]
    return paragraphs


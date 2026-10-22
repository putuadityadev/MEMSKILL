"""Build 2x2 contact sheets from a PDF so an AI agent can review 4 pages per image.

Usage: python contact_sheet.py <file.pdf> <outDir> [dpi]
Writes <outDir>/sheet1.png, sheet2.png, ... and prints the page count.
"""
import sys

import pymupdf


def main() -> None:
    pdf, out = sys.argv[1], sys.argv[2]
    dpi = int(sys.argv[3]) if len(sys.argv) > 3 else 85
    src = pymupdf.open(pdf)
    w, h = src[0].rect.width, src[0].rect.height
    sheets = pymupdf.open()
    for start in range(0, len(src), 4):
        page = sheets.new_page(width=w * 2 + 10, height=h * 2 + 10)
        for k in range(4):
            i = start + k
            if i >= len(src):
                break
            x, y = (k % 2) * (w + 10), (k // 2) * (h + 10)
            page.show_pdf_page(pymupdf.Rect(x, y, x + w, y + h), src, i)
    for n, page in enumerate(sheets, start=1):
        page.get_pixmap(dpi=dpi).save(f"{out}/sheet{n}.png")
    print(f"pages: {len(src)}  sheets: {len(sheets)}  -> {out}/sheet*.png")


if __name__ == "__main__":
    main()

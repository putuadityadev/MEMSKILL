#!/usr/bin/env bash
# Render a .docx to PDF with LibreOffice, then build 2x2 contact sheets (sheet1.png, ...) for visual review.
# Usage: ./render_check.sh <file.docx> [outDir]
set -euo pipefail
DOCX="$(realpath "$1")"
OUT="$(realpath -m "${2:-$(dirname "$DOCX")/render}")"
HERE="$(cd "$(dirname "$0")" && pwd)"
mkdir -p "$OUT"

SOFFICE_BIN="${SOFFICE:-$(command -v soffice || command -v libreoffice || true)}"
if [ -z "$SOFFICE_BIN" ]; then
  echo "LibreOffice not found. Set SOFFICE=<path to soffice> or see scripts/README.md" >&2
  exit 2
fi

timeout 240 "$SOFFICE_BIN" --headless --convert-to pdf --outdir "$OUT" "$DOCX" >/dev/null 2>&1
PDF="$OUT/$(basename "${DOCX%.*}").pdf"
[ -f "$PDF" ] || { echo "PDF conversion failed" >&2; exit 3; }
echo "PDF: $PDF"

PY=python3
[ -x "$HERE/.venv/bin/python" ] && PY="$HERE/.venv/bin/python"
if "$PY" -c "import pymupdf" 2>/dev/null; then
  "$PY" "$HERE/contact_sheet.py" "$PDF" "$OUT"
else
  echo "pymupdf not installed; open the PDF manually (run ./setup.sh to install it)."
fi

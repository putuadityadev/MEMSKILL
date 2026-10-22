#!/usr/bin/env bash
# One-time setup for the feature-spec tooling. Safe to re-run.
set -euo pipefail
cd "$(dirname "$0")"

echo "==> Node dependencies"
if ! command -v node >/dev/null; then echo "Node.js >= 18 is required"; exit 1; fi
npm install --no-audit --no-fund --silent

echo "==> Diagram font"
if [ -s fonts/Virgil.ttf ]; then
  echo "fonts/Virgil.ttf present"
else
  # Fallback: fetch Excalidraw's Virgil (woff2) and convert to TTF with fontTools.
  mkdir -p fonts
  curl -sSL -o fonts/Virgil.woff2 https://unpkg.com/@excalidraw/excalidraw@0.17.6/dist/excalidraw-assets/Virgil.woff2
  python3 -m venv .venv && .venv/bin/pip install -q fonttools brotli
  .venv/bin/python -c "from fontTools.ttLib import TTFont; f=TTFont('fonts/Virgil.woff2'); f.flavor=None; f.save('fonts/Virgil.ttf')"
  rm -f fonts/Virgil.woff2
  echo "fonts/Virgil.ttf created"
fi

echo "==> Document renderer (optional, for visual review)"
if command -v soffice >/dev/null || command -v libreoffice >/dev/null || [ -n "${SOFFICE:-}" ]; then
  echo "LibreOffice found"
else
  echo "LibreOffice not found. render_check.sh needs it. Options:"
  echo "  - apt install libreoffice-writer   (or brew install --cask libreoffice)"
  echo "  - portable: download an AppImage from https://appimages.libreitalia.org/, run"
  echo "    ./LibreOffice-*.AppImage --appimage-extract, then export SOFFICE=<path>/squashfs-root/opt/libreoffice*/program/soffice"
fi

echo "==> PDF rasterizer (optional)"
if python3 -c "import pymupdf" 2>/dev/null || { [ -x .venv/bin/python ] && .venv/bin/python -c "import pymupdf" 2>/dev/null; }; then
  echo "pymupdf found"
else
  echo "Installing pymupdf into scripts/.venv"
  [ -x .venv/bin/python ] || python3 -m venv .venv
  .venv/bin/pip install -q pymupdf || echo "pymupdf install failed; render_check.sh will only produce the PDF"
fi

echo "Done. Try: npm run example && npm run render"

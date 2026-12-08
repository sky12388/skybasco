#!/usr/bin/env bash
set -euo pipefail

# SkyWalkerBasco v1.0.0 — Official CLI Installer (Linux & macOS)
# Developed by Sky Walker Consortium (https://smartassist.asia)

VERSION="1.0.0"
REPO="sky12388/skywalkerbasco"
DEB_URL="https://github.com/${REPO}/releases/download/v${VERSION}/SkyWalkerBasco_${VERSION}_amd64.deb"

echo "============================================================"
echo "  ♫ SkyWalkerBasco v${VERSION} — CLI Installer"
echo "  Developed by Sky Walker Consortium (smartassist.asia)"
echo "============================================================"
echo ""

OS="$(uname -s)"
ARCH="$(uname -m)"

case "$OS" in
  Linux)
    echo "[1/3] Detected Linux (${ARCH})"
    if command -v apt >/dev/null 2>&1; then
      TMP_DEB="$(mktemp /tmp/SkyWalkerBasco_XXXXXX.deb)"
      echo "[2/3] Downloading SkyWalkerBasco_${VERSION}_amd64.deb..."
      curl -fL --progress-bar -o "$TMP_DEB" "$DEB_URL"
      echo "[3/3] Installing via apt (sudo password may be prompted)..."
      sudo apt install -y "$TMP_DEB"
      rm -f "$TMP_DEB"
      echo ""
      echo "✓ SkyWalkerBasco v${VERSION} installed successfully!"
      echo "  Launch from your Applications menu or run: skywalkerbasco"
    else
      echo "This installer currently supports Debian/Ubuntu (apt)."
      echo "Download the .deb package manually from:"
      echo "  https://github.com/${REPO}/releases/tag/v${VERSION}"
      exit 1
    fi
    ;;
  Darwin)
    echo "[1/2] Detected macOS (${ARCH})"
    echo "[2/2] macOS Native Build Instructions:"
    echo ""
    echo "  SkyWalkerBasco uses native CoreAudio & CoreMIDI via Rust + Tauri v2."
    echo "  To build & install the native macOS .app/.dmg on this Mac:"
    echo ""
    echo "    1. Install Xcode Command Line Tools:  xcode-select --install"
    echo "    2. Install Rust & Node.js:            curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh"
    echo "    3. Inside the openbasco folder run:   npm install && npm run tauri build -- --bundles dmg"
    echo "    4. Open the generated .dmg in:        src-tauri/target/release/bundle/dmg/"
    echo ""
    echo "  Visit https://sky12388.github.io/skywalkerbasco/ for updates."
    ;;
  *)
    echo "Unsupported OS: ${OS}. For Windows 10/11, download the .exe installer from:"
    echo "  https://github.com/${REPO}/releases/download/v${VERSION}/SkyWalkerBasco_${VERSION}_x64-setup.exe"
    exit 1
    ;;
esac

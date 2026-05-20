#!/usr/bin/env zsh
# Flutter development environment setup for macOS Apple Silicon (M4)
# Usage: chmod +x setup-flutter-macos-m4.sh && ./setup-flutter-macos-m4.sh

set -e

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

info()    { echo "${GREEN}[✓]${NC} $1"; }
warn()    { echo "${YELLOW}[!]${NC} $1"; }
section() { echo "\n${GREEN}=== $1 ===${NC}"; }

# ─── Homebrew ────────────────────────────────────────────────────────────────
section "Homebrew"
if ! command -v brew &>/dev/null; then
  info "Installing Homebrew..."
  /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
  eval "$(/opt/homebrew/bin/brew shellenv)"
  echo 'eval "$(/opt/homebrew/bin/brew shellenv)"' >> ~/.zprofile
else
  info "Homebrew already installed"
fi

# ─── Flutter SDK ─────────────────────────────────────────────────────────────
section "Flutter SDK"
if ! command -v flutter &>/dev/null; then
  info "Installing Flutter..."
  brew install --cask flutter
else
  info "Flutter already installed: $(flutter --version 2>&1 | head -1)"
fi

# ─── Android Studio ──────────────────────────────────────────────────────────
section "Android Studio"
if [ ! -d "/Applications/Android Studio.app" ]; then
  info "Installing Android Studio..."
  brew install --cask android-studio
else
  info "Android Studio already installed"
fi

# ─── Java (JDK from Android Studio) ─────────────────────────────────────────
section "Java / JDK"
JAVA_HOME_PATH="/Applications/Android Studio.app/Contents/jbr/Contents/Home"
if [ -d "$JAVA_HOME_PATH" ]; then
  if ! grep -q "JAVA_HOME" ~/.zshrc 2>/dev/null; then
    info "Adding JAVA_HOME to ~/.zshrc..."
    cat >> ~/.zshrc <<EOF

# Android Studio JDK
export JAVA_HOME="$JAVA_HOME_PATH"
export PATH="\$JAVA_HOME/bin:\$PATH"
EOF
  else
    info "JAVA_HOME already in ~/.zshrc"
  fi
  export JAVA_HOME="$JAVA_HOME_PATH"
  export PATH="$JAVA_HOME/bin:$PATH"
  info "Java: $(java -version 2>&1 | head -1)"
else
  warn "Android Studio JDK not found — open Android Studio once to finish SDK setup, then re-run this script"
fi

# ─── Android SDK licenses ────────────────────────────────────────────────────
section "Android SDK Licenses"
if command -v flutter &>/dev/null && [ -d "$JAVA_HOME_PATH" ]; then
  info "Accepting Android licenses (press Enter if prompted)..."
  flutter doctor --android-licenses --no-color <<< "y
y
y
y
y" 2>&1 | tail -5 || true
else
  warn "Skipping license acceptance — complete Android Studio setup first"
fi

# ─── VS Code extensions ───────────────────────────────────────────────────────
section "VS Code Extensions"
if command -v code &>/dev/null; then
  for ext in dart-code.flutter dart-code.dart-code; do
    if code --list-extensions 2>/dev/null | grep -q "$ext"; then
      info "$ext already installed"
    else
      info "Installing $ext..."
      code --install-extension "$ext"
    fi
  done
else
  warn "VS Code CLI (code) not found — install extensions manually:"
  warn "  dart-code.flutter  |  dart-code.dart-code"
fi

# ─── Flutter doctor ───────────────────────────────────────────────────────────
section "Flutter Doctor"
flutter doctor -v 2>&1 || true

# ─── Done ─────────────────────────────────────────────────────────────────────
echo ""
echo "${GREEN}Setup complete!${NC}"
echo ""
echo "Next steps:"
echo "  1. Open Android Studio → More Actions → Virtual Device Manager"
echo "     → Create Device → Pixel 7 → API 34 (ARM Images tab) → Finish"
echo "  2. Reload shell:  source ~/.zshrc"
echo "  3. Test setup:    flutter create test_app && cd test_app && flutter run"
echo "  4. If any [!] in flutter doctor output, fix them before continuing"

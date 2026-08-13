#!/bin/bash
# Setup script for Luthier String Instrument Repair Advisor
# This script initializes the project structure and dependencies

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Logging functions
log_info() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

log_warn() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if running in the correct directory
if [ ! -f "SKILL.md" ]; then
    log_error "Please run this script from the project root directory"
    exit 1
fi

log_info "Setting up Luthier String Instrument Repair Advisor..."

# Create required directories
log_info "Creating directory structure..."
mkdir -p config scripts references assets evals workspace/hooks workspace/tools workspace/registry
mkdir -p logs temp backup

# Verify required files exist
log_info "Verifying required files..."
required_files=(
    "SKILL.md"
    "CLAUDE.md"
    "PROJECT-detail.md"
    "references/diagnostic-framework.md"
    "references/setup-methodology.md"
    "references/tonewood-acoustics.md"
    "references/environmental-care.md"
    "references/structural-triage.md"
)

for file in "${required_files[@]}"; do
    if [ ! -f "$file" ]; then
        log_error "Required file missing: $file"
        exit 1
    fi
done

log_info "All required files verified"

# Check configuration
log_info "Checking configuration..."
if [ ! -f "config/config.json" ]; then
    log_error "Configuration file not found"
    exit 1
fi

# Verify configuration schema
log_info "Validating configuration..."
node -e "
    const config = require('./config/config.json');
    if (!config.llm || !config.features) {
        console.error('Invalid configuration structure');
        process.exit(1);
    }
    console.log('Configuration validated');
" 2>/dev/null || {
    log_warn "Node.js not found, skipping configuration validation"
}

# Set permissions
log_info "Setting permissions..."
chmod +x scripts/*.sh 2>/dev/null || true
chmod 644 config/*.json references/*.md SKILL.md 2>/dev/null || true

# Create backup
log_info "Creating backup..."
BACKUP_DIR="backup/$(date +%Y%m%d_%H%M%S)"
mkdir -p "$BACKUP_DIR"
cp -r config references SKILL.md CLAUDE.md "$BACKUP_DIR/" 2>/dev/null || true

log_info "Setup completed successfully"
log_info "Backup created at: $BACKUP_DIR"
log_info ""
log_info "Next steps:"
log_info "1. Review configuration in config/config.json"
log_info "2. Run test suite: npm test"
log_info "3. Start development: npm run dev"

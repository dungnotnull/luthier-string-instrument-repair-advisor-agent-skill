#!/bin/bash
# Validation script for skill integrity and configuration
# Runs comprehensive validation checks on the skill

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Validation counters
VALIDATIONS_PASSED=0
VALIDATIONS_FAILED=0

# Validation functions
pass() {
    echo -e "${GREEN}✓${NC} $1"
    ((VALIDATIONS_PASSED++))
}

fail() {
    echo -e "${RED}✗${NC} $1"
    ((VALIDATIONS_FAILED++))
}

warn() {
    echo -e "${YELLOW}⚠${NC} $1"
}

log_info() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

log_section() {
    echo ""
    echo "=== $1 ==="
}

# Validation checks
validate_structure() {
    log_section "Validating Project Structure"

    # Required directories
    required_dirs=("config" "references" "scripts" "workspace")
    for dir in "${required_dirs[@]}"; do
        if [ -d "$PROJECT_ROOT/$dir" ]; then
            pass "Directory exists: $dir"
        else
            fail "Directory missing: $dir"
        fi
    done

    # Required files
    required_files=(
        "SKILL.md"
        "CLAUDE.md"
        "PROJECT-detail.md"
        "README.md"
    )
    for file in "${required_files[@]}"; do
        if [ -f "$PROJECT_ROOT/$file" ]; then
            pass "File exists: $file"
        else
            fail "File missing: $file"
        fi
    done
}

validate_references() {
    log_section "Validating Reference Documents"

    reference_files=(
        "references/diagnostic-framework.md"
        "references/setup-methodology.md"
        "references/tonewood-acoustics.md"
        "references/environmental-care.md"
        "references/structural-triage.md"
    )

    for file in "${reference_files[@]}"; do
        if [ -f "$PROJECT_ROOT/$file" ]; then
            # Check file size (should be substantive)
            size=$(wc -c < "$PROJECT_ROOT/$file" 2>/dev/null || echo 0)
            if [ "$size" -gt 1000 ]; then
                pass "Reference file valid: $file ($size bytes)"
            else
                fail "Reference file too small: $file ($size bytes)"
            fi

            # Check for markdown format
            if grep -q "^#" "$PROJECT_ROOT/$file" 2>/dev/null; then
                pass "Markdown format valid: $file"
            else
                fail "Invalid markdown format: $file"
            fi
        else
            fail "Reference file missing: $file"
        fi
    done
}

validate_skill_md() {
    log_section "Validating SKILL.md"

    local skill_file="$PROJECT_ROOT/SKILL.md"

    if [ ! -f "$skill_file" ]; then
        fail "SKILL.md not found"
        return
    fi

    # Check frontmatter
    if grep -q "^name:" "$skill_file" && grep -q "^description:" "$skill_file"; then
        pass "SKILL.md frontmatter valid"
    else
        fail "SKILL.md frontmatter incomplete"
    fi

    # Check for mandatory disclaimer
    if grep -qi "disclaimer" "$skill_file"; then
        pass "Mandatory disclaimer present"
    else
        fail "Mandatory disclaimer missing"
    fi

    # Check for core sections
    required_sections=(
        "Core Methodologies"
        "Output Structure"
        "Key Reference Documents"
    )

    for section in "${required_sections[@]}"; do
        if grep -q "$section" "$skill_file"; then
            pass "Section present: $section"
        else
            fail "Section missing: $section"
        fi
    done
}

validate_configuration() {
    log_section "Validating Configuration"

    local config_file="$PROJECT_ROOT/config/config.json"

    if [ ! -f "$config_file" ]; then
        fail "Configuration file not found: config.json"
        return
    fi

    # Validate JSON syntax
    if python -m json.tool "$config_file" > /dev/null 2>&1; then
        pass "Configuration JSON valid"
    else
        fail "Configuration JSON invalid"
        return
    fi

    # Check required fields
    required_fields=("environment" "version" "llm" "features")
    for field in "${required_fields[@]}"; do
        if grep -q "\"$field\"" "$config_file"; then
            pass "Config field present: $field"
        else
            fail "Config field missing: $field"
        fi
    done
}

validate_scripts() {
    log_section "Validating Scripts"

    scripts_dir="$PROJECT_ROOT/scripts"

    if [ ! -d "$scripts_dir" ]; then
        warn "Scripts directory not found"
        return
    fi

    # Check script executability
    for script in "$scripts_dir"/*.sh; do
        if [ -f "$script" ]; then
            if [ -x "$script" ]; then
                pass "Script executable: $(basename "$script")"
            else
                warn "Script not executable: $(basename "$script")"
            fi

            # Check for shebang
            if head -n1 "$script" | grep -q "^#!/"; then
                pass "Script has shebang: $(basename "$script")"
            else
                fail "Script missing shebang: $(basename "$script")"
            fi
        fi
    done
}

validate_workspace() {
    log_section "Validating Workspace"

    workspace_dirs=(
        "workspace/hooks"
        "workspace/tools"
        "workspace/registry"
    )

    for dir in "${workspace_dirs[@]}"; do
        if [ -d "$PROJECT_ROOT/$dir" ]; then
            pass "Workspace directory exists: $dir"
        else
            warn "Workspace directory missing: $dir"
        fi
    done
}

validate_documentation() {
    log_section "Validating Documentation"

    doc_files=(
        "README.md"
        "PROJECT-detail.md"
        "DEVELOPMENT-TASK-BY-PHASES.md"
    )

    for file in "${doc_files[@]}"; do
        if [ -f "$PROJECT_ROOT/$file" ]; then
            pass "Documentation exists: $(basename "$file")"
        else
            warn "Documentation missing: $(basename "$file")"
        fi
    done
}

# Main execution
log_info "Starting skill validation..."
echo ""

cd "$PROJECT_ROOT"

# Run validation sections
validate_structure
validate_references
validate_skill_md
validate_configuration
validate_scripts
validate_workspace
validate_documentation

# Summary
log_section "Validation Summary"
echo "Passed: $VALIDATIONS_PASSED"
echo "Failed: $VALIDATIONS_FAILED"

if [ $VALIDATIONS_FAILED -eq 0 ]; then
    log_info "All validations passed!"
    exit 0
else
    log_info "Validation failed with $VALIDATIONS_FAILED error(s)"
    exit 1
fi

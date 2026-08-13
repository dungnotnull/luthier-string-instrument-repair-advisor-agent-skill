#!/bin/bash
# Cleanup script for temporary files and build artifacts
# Removes temporary files, logs, and build artifacts while preserving source

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

log_info() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

log_warn() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Confirmation
if [ "$1" != "--force" ]; then
    echo "This will remove temporary files and build artifacts."
    echo "Use --force to skip confirmation."
    read -p "Continue? (y/N) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        log_info "Cleanup cancelled"
        exit 0
    fi
fi

log_info "Starting cleanup..."

# Clean temporary directories
temp_dirs=("temp" "logs" "*.log")
for dir in "${temp_dirs[@]}"; do
    if [ -d "$PROJECT_ROOT/$dir" ] || [ -f "$PROJECT_ROOT/$dir" ]; then
        log_info "Removing: $dir"
        rm -rf "$PROJECT_ROOT/$dir"
    fi
done

# Clean workspace temp files
workspace_temp=(
    "workspace/*.tmp"
    "workspace/*.cache"
    "workspace/*.log"
)
for pattern in "${workspace_temp[@]}"; do
    find "$PROJECT_ROOT/workspace" -type f -name "$(basename "$pattern")" -delete 2>/dev/null || true
done

# Clean backup directory (keep only the 5 most recent)
if [ -d "$PROJECT_ROOT/backup" ]; then
    backup_count=$(find "$PROJECT_ROOT/backup" -mindepth 1 -maxdepth 1 -type d | wc -l)
    if [ "$backup_count" -gt 5 ]; then
        log_info "Cleaning old backups (keeping 5 most recent)..."
        find "$PROJECT_ROOT/backup" -mindepth 1 -maxdepth 1 -type d -printf '%T@ %p\n' | \
            sort -n | head -n -5 | cut -d' ' -f2- | xargs rm -rf
    fi
fi

# Clean evals temp files
if [ -d "$PROJECT_ROOT/evals" ]; then
    find "$PROJECT_ROOT/evals" -type f -name "*.tmp" -delete 2>/dev/null || true
    find "$PROJECT_ROOT/evals" -type f -name "*.cache" -delete 2>/dev/null || true
fi

# Clean development artifacts
dev_artifacts=(
    "node_modules/.cache"
    ".eslintcache"
    "*.tsbuildinfo"
)
for artifact in "${dev_artifacts[@]}"; do
    find "$PROJECT_ROOT" -type f -name "$(basename "$artifact")" -delete 2>/dev/null || true
done

log_info "Cleanup completed"

# Show disk usage summary
if [ -d "$PROJECT_ROOT/backup" ]; then
    backup_size=$(du -sh "$PROJECT_ROOT/backup" 2>/dev/null | cut -f1)
    log_info "Backup directory size: $backup_size"
fi

project_size=$(du -sh "$PROJECT_ROOT" 2>/dev/null | cut -f1)
log_info "Total project size: $project_size"

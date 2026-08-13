#!/bin/bash
# Knowledge ingestion script
# Processes and ingests reference documentation into the knowledge base

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

log_info() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

log_warn() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

log_info "Starting knowledge ingestion..."

# Source files to ingest
declare -A SOURCE_FILES=(
    ["diagnostic-framework"]="references/diagnostic-framework.md"
    ["setup-methodology"]="references/setup-methodology.md"
    ["tonewood-acoustics"]="references/tonewood-acoustics.md"
    ["environmental-care"]="references/environmental-care.md"
    ["structural-triage"]="references/structural-triage.md"
)

# Create knowledge base directory
KNOWLEDGE_BASE_DIR="$PROJECT_ROOT/workspace/knowledge-base"
mkdir -p "$KNOWLEDGE_BASE_DIR"

# Process each reference file
for key in "${!SOURCE_FILES[@]}"; do
    source_file="${SOURCE_FILES[$key]}"
    output_file="$KNOWLEDGE_BASE_DIR/${key}.json"

    log_info "Processing: $source_file"

    if [ ! -f "$PROJECT_ROOT/$source_file" ]; then
        log_warn "Source file not found: $source_file"
        continue
    fi

    # Create metadata
    cat > "$output_file" << EOF
{
  "id": "$key",
  "source": "$source_file",
  "processed_at": "$(date -u +"%Y-%m-%dT%H:%M:%SZ")",
  "type": "reference-document",
  "language": "markdown",
  "size_bytes": $(wc -c < "$PROJECT_ROOT/$source_file" 2>/dev/null || echo 0),
  "line_count": $(wc -l < "$PROJECT_ROOT/$source_file" 2>/dev/null || echo 0),
  "checksum": "$(shasum "$PROJECT_ROOT/$source_file" 2>/dev/null | cut -d' ' -f1 || echo 'unknown')"
}
EOF

    log_info "Created knowledge entry: $key"
done

# Create index
INDEX_FILE="$KNOWLEDGE_BASE_DIR/index.json"
log_info "Creating knowledge index..."

cat > "$INDEX_FILE" << EOF
{
  "version": "1.0.0",
  "generated_at": "$(date -u +"%Y-%m-%dT%H:%M:%SZ")",
  "entries": $(
    for key in "${!SOURCE_FILES[@]}"; do
        echo "\"$key\""
    done | paste -sd, - | sed 's/.*/[&]/'
  ),
  "total_entries": ${#SOURCE_FILES[@]},
  "source_directory": "references/",
  "output_directory": "workspace/knowledge-base/"
}
EOF

log_info "Knowledge ingestion completed"
log_info "Knowledge base location: $KNOWLEDGE_BASE_DIR"
log_info "Index file: $INDEX_FILE"

# Summary
log_info ""
log_info "Summary:"
log_info "- Processed ${#SOURCE_FILES[@]} reference documents"
log_info "- Created $KNOWLEDGE_BASE_DIR"
log_info "- Generated index: index.json"

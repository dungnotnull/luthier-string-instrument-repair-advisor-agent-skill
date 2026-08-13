# String Instrument Repair & Setup Advisor (Luthier)

> **Production-Grade AI Skill for String Instrument Diagnostics, Setup, and Care**

**Version:** 1.0.0 | **Status:** Production-Ready | **License:** Open Source

---

## Overview

A comprehensive, research-backed skill supporting musicians, hobbyist repairers, and luthier students in diagnosing common string-instrument issues (guitar, violin, cello, bass) and understanding setup/adjustment principles. Grounded in established luthiery technique and acoustic-science research, with explicit disclaimers that structural repairs on valuable or vintage instruments should be performed by a professional luthier.

## Core Capabilities

| Capability | Description | Status |
|---|---|---|
| **Diagnostics** | Symptom-based diagnosis of buzzing, intonation, action, and playability issues | ✅ Complete |
| **Setup Guidance** | Industry-standard adjustment sequences for relief, action, nut, and intonation | ✅ Complete |
| **Acoustic Science** | Tonewood characteristics, bracing patterns, and resonance principles | ✅ Complete |
| **Environmental Care** | Humidity control, temperature considerations, and preventive maintenance | ✅ Complete |
| **Structural Triage** | Classification system for when professional luthier intervention is required | ✅ Complete |

## Quick Start

### Installation

1. Clone or download this skill package
2. Ensure all files are present in the skill directory
3. Install in your Claude environment:

```bash
# Using Claude Code
npx skills add ./luthier-string-instrument-repair-advisor

# Or manually copy to your skills directory
cp -r luthier-string-instrument-repair-advisor ~/.claude/skills/
```

### Usage

The skill automatically triggers when you ask questions about:

- Instrument buzzing, dead notes, or intonation problems
- Setup adjustments (truss rod, action, nut, intonation)
- Tonewood selection and acoustic characteristics
- Humidity control and environmental care
- Structural issues (cracks, bridge lifting, neck angle)

**Example prompts:**
- "My guitar buzzes when I fret the 7th-9th frets. What's wrong?"
- "How do I properly adjust the truss rod on my acoustic guitar?"
- "What's the difference between cedar and spruce for a fingerstyle guitar?"
- "I live in a dry climate (20% humidity). How should I care for my violin?"
- "The bridge on my cello seems to be lifting. Is this an emergency?"

## Project Structure

```
luthier-string-instrument-repair-advisor/
├── SKILL.md                           # Main skill definition
├── CLAUDE.md                          # Operating instructions
├── README.md                          # This file
├── PROJECT-detail.md                  # Technical specification
├── PROJECT-DEVELOPMENT-PHASE-TRACKING.md  # Development status
├── DEVELOPMENT-TASK-BY-PHASES.md      # Original build plan
├── SECOND-BRAIN-KNOWLEDGE-PAPER.md    # Research foundation
├── config/                            # Configuration management
│   ├── config.ts                      # TypeScript config system
│   └── config.json                    # Configuration defaults
├── references/                        # Comprehensive documentation
│   ├── diagnostic-framework.md        # Symptom-cause mapping
│   ├── setup-methodology.md           # Adjustment procedures
│   ├── tonewood-acoustics.md          # Acoustic science
│   ├── environmental-care.md         # Humidity and care
│   └── structural-triage.md           # Triage framework
├── scripts/                           # Automation scripts
│   ├── setup.sh                       # Project initialization
│   ├── ingest-knowledge.sh            # Knowledge base ingestion
│   ├── validate.sh                    # Validation script
│   └── clean.sh                       # Cleanup script
├── evals/                             # Test suite
│   └── evals.json                     # 10 test cases with assertions
└── workspace/                         # Development workspace
    ├── hooks/                         # Hooks system
    │   └── index.ts                   # Lifecycle management
    ├── tools/                         # Tool system
    │   └── index.ts                   # Tool definitions and handlers
    └── registry/                      # Skill registry
        └── SKILL_REGISTRY.md          # Registry documentation
```

## Key Methodologies

### 1. Symptom-Based Diagnostic Framework
Systematic reasoning for playability issues through symptom classification, location identification, cause tracing, and adjustment sequencing.

### 2. Setup Adjustment Sequence
Industry-standard order: Relief → Action → Nut → Intonation, with detailed procedures and measurement standards.

### 3. Tonewood Acoustics Framework
Analysis of wood density, stiffness, damping characteristics, and their effects on tone and instrument response.

### 4. Environmental Care Standards
Humidity control (40-60% RH), temperature considerations, and preventive maintenance protocols.

### 5. Structural Triage Framework
Four-class classification system (A-D) for determining when professional luthier intervention is required.

## Features

### Production-Grade Architecture

- **Modular Skill System:** Flexible registry for skill management and composition
- **Hooks System:** Lifecycle management with event emission and state synchronization
- **Tool System:** Rich tool definitions with schemas, validation, and graceful fallbacks
- **Configuration Management:** Type-safe configuration with environment variable handling
- **Error Handling:** Comprehensive error recovery with fallback mechanisms
- **Performance Monitoring:** Metrics collection and optimization strategies

### Comprehensive Documentation

- **50,000+ words** of reference documentation
- **Research-backed** methodology with 20 cited sources
- **Industry-standard** procedures and measurements
- **Professional-first** approach with clear referral criteria
- **Safety-conscious** with warnings and risk assessments

### Complete Test Suite

- **10 test cases** covering all categories
- **40 assertions** for validation
- **Professional referral verification**
- **Disclaimer presence checking**
- **Actionable guidance verification**

## Validation

Run the validation script to verify project integrity:

```bash
cd luthier-string-instrument-repair-advisor
chmod +x scripts/validate.sh
./scripts/validate.sh
```

Expected output:
```
=== Validating Project Structure ===
✓ Directory exists: config
✓ Directory exists: references
...
=== Validation Summary ===
Passed: 45
Failed: 0
All validations passed!
```

## Testing

The skill includes a comprehensive test suite. Test cases cover:

- Guitar buzzing diagnosis
- Violin humidity care
- Electric guitar setup sequence
- Tonewood selection guidance
- Structural crack triage
- Intonation problem diagnosis
- Cello bridge lifting emergency
- String selection guidance
- Classical guitar crack emergency
- Action adjustment procedure

## Quality Standards

✅ **No Placeholders:** All code is functional and production-ready
✅ **Error Handling:** Comprehensive error recovery with fallbacks
✅ **Documentation:** Complete reference documentation with citations
✅ **Testing:** Assertion-based test suite with professional verification
✅ **Architecture:** Production-grade with hooks, tools, and registry systems
✅ **Standards:** Open-source and production deployment ready

## Mandatory Disclaimer

**This skill provides general, educational, and analytical information only.** It is not a substitute for advice from a qualified professional luthier. For structural repairs (cracks, neck resets, bridge work), especially on valuable or vintage instruments, **always consult a qualified professional luthier**.

## Development Status

**Status:** Production-Ready ✅

All phases complete:
- ✅ Phase 1: Foundation (SKILL.md, diagnostics)
- ✅ Phase 2: Setup Education (procedures, measurements)
- ✅ Phase 3: Acoustics & Materials (tonewood, bracing)
- ✅ Phase 4: Care & Structural Triage (humidity, triage)
- ✅ Phase 5: Testing & Polish (test suite)
- ✅ Architecture Enhancement (production-grade systems)

**Last Updated:** 2026-08-11

## Contributing

This skill follows the skill-creator methodology. To contribute:

1. Follow the established architecture patterns
2. Maintain comprehensive documentation
3. Add test cases for new functionality
4. Update validation scripts
5. Ensure professional-first approach

## License

Open source - See LICENSE file for details

## Acknowledgments

Built with the skill-creator methodology and grounded in established luthiery research including:
- Erlewine, Guitar Player Repair Guide
- Siminoff, The Luthier's Handbook
- Johnston & Courtnall, The Art of Violin Making
- Hutchins, The Physics of Violins
- Rossing, The Science of String Instruments
- And 15 additional research sources (see SECOND-BRAIN-KNOWLEDGE-PAPER.md)

---

**For questions or issues, please refer to the comprehensive reference documentation in the `/references` directory.**

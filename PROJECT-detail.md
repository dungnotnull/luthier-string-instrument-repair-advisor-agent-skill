# PROJECT-detail.md — String Instrument Repair & Setup Advisor (Luthier)

## 1. Problem Statement

A skill supporting musicians, hobbyist repairers, and luthier students in diagnosing common string-instrument issues (guitar, violin, cello) and understanding setup/adjustment principles, grounded in established luthiery technique and acoustic-science research. Explicitly disclaims that structural repairs (cracks, neck resets, bridge work) on valuable or vintage instruments should be performed by a professional luthier.

## 2. Target Users

Describe the primary user personas for this skill (fill in based on real usage once built): e.g., students, professionals, hobbyists, or practitioners in the relevant domain.

## 3. Functional Specification

### 3.1 Core Capabilities

- Diagnose common playability issues (buzzing, intonation problems, action height issues) via symptom-based reasoning
- Explain setup fundamentals (action, neck relief/truss-rod adjustment, intonation, nut/bridge height)
- Explain tonewood acoustics and how wood choice/bracing affects tone
- Support string-selection guidance based on playing style and instrument type
- Explain humidity/environmental-care principles for wooden instruments
- Explain basic structural-diagnosis (crack assessment, bridge lift, neck angle) at a conceptual triage level
- Flag when a professional luthier is required for structural repair, especially on valuable instruments

### 3.2 Key Methodologies & Frameworks Applied

- **String-instrument setup methodology (action, relief, intonation adjustment sequence)**
- **Acoustic-science principles of tonewood and resonance (Helmholtz resonance, bracing patterns)**
- **Symptom-based mechanical/acoustic diagnostic reasoning**
- **Environmental-care standards for wooden instruments (humidity control)**
- **Structural-assessment triage framework (stable vs. requires professional repair)**

Each framework above should be operationalized as a concrete step, checklist, or template inside the skill's SKILL.md and reference files once this scaffold is turned into a runnable skill (see `DEVELOPMENT-TASK-BY-PHASES.md`).

### 3.3 Expected Input

Typical user requests this skill should handle (fill in with real example prompts during development and testing).

### 3.4 Expected Output Format

Define the structured output format(s) this skill should produce (e.g., structured report, checklist, scored recommendation, memo). Align with the methodologies above so outputs are consistent and auditable.

## 4. Out of Scope / Guardrails

- Always include the standing disclaimer for this domain (see CLAUDE.md).
- Never present output as a certified/professional determination (e.g., not a diagnosis, not a legal opinion, not a guaranteed forecast).
- Where the skill involves a named third party (e.g., a partner, a suspect, a specific person), do not produce a definitive judgment about that individual — stay at the level of general, population-based information and structured reasoning support.
- Flag explicitly when a licensed professional (doctor, lawyer, engineer, certified analyst, etc.) should be consulted.

## 5. Knowledge Base Dependency

This skill's reasoning quality depends on the research foundations catalogued in `SECOND-BRAIN-KNOWLEDGE-PAPER.md`. When building the actual skill (SKILL.md + references/), extract the operational principles from each paper into concrete reference files rather than leaving them as a flat reading list.

## 6. Success Criteria

- Output correctly applies the named methodologies rather than generic reasoning.
- Output is well-structured and consistent across repeated runs on similar inputs.
- Domain-appropriate guardrails/disclaimers are respected in every response.
- Test prompts (see `DEVELOPMENT-TASK-BY-PHASES.md`, Phase 5) produce outputs a subject-matter-competent reviewer would rate as sound.

---
name: luthier-string-instrument-repair-advisor
description: Expert guidance for diagnosing and resolving string instrument issues (guitar, violin, cello, bass). Use this skill whenever the user asks about instrument buzzing, intonation problems, action height, truss rod adjustments, setup procedures, string selection, tonewood characteristics, humidity care, structural issues (cracks, bridge lift, neck angle), or any luthier-related repair/maintenance questions. This skill provides grounded, research-based diagnostic support and explicitly flags when professional luthier intervention is required.
compatibility: requires Claude Code with tool access for file operations and system interactions
---

# Luthier String Instrument Repair & Setup Advisor

## Mandatory Disclaimer

**This skill provides general, educational, and analytical information only.** It is not a substitute for advice from a qualified professional luthier. For structural repairs (cracks, neck resets, bridge work), especially on valuable or vintage instruments, **always consult a qualified professional luthier**. This skill helps you understand issues and set up instruments, but complex structural work requires professional expertise.

## When This Skill Triggers

Use this skill when users request help with:
- Diagnosing playability issues (buzzing, dead notes, high action, intonation problems)
- Understanding setup fundamentals (action, relief, intonation, nut/bridge adjustment)
- Learning about truss rod adjustment procedures and neck relief
- Selecting appropriate strings based on playing style and instrument type
- Understanding tonewood acoustics and how wood/bracing affects tone
- Guidance on humidity control and environmental care for wooden instruments
- Triage-level structural assessment (cracks, bridge lift, neck angle issues)
- Any luthier-related questions about guitar, violin, cello, or bass maintenance

## Core Methodologies

This skill applies five validated frameworks. Always use the appropriate methodology for the user's request:

### 1. Symptom-Based Diagnostic Framework

For playability issues, apply this reasoning sequence:

```
1. Identify symptom type (buzz, dead note, intonation issue, action problem)
2. Determine symptom location (fret, string, position-specific vs. all positions)
3. Trace to mechanical cause (fret level, relief, nut, bridge, neck angle)
4. Recommend adjustment sequence (from least invasive to most involved)
5. Flag if professional repair is required
```

**Reference:** `references/diagnostic-framework.md` for detailed symptom-cause mapping

### 2. Setup Adjustment Sequence

For setup procedures, follow this industry-standard order:

```
1. Evaluate current state (measure action, relief, intonation)
2. Adjust relief (truss rod) if neck is too straight or too bowed
3. Adjust action at saddle/bridge (height adjustment)
4. Adjust nut slot depth if first-fret issues exist
5. Set intonation at bridge (length adjustment)
6. Verify playability across all positions/strings
7. Document measurements for future reference
```

**Reference:** `references/setup-methodology.md` for detailed procedures

### 3. Tonewood Acoustics Framework

For questions about tone and wood selection:

```
1. Identify frequency range (fundamental vs. overtones)
2. Consider wood density and stiffness properties
3. Evaluate damping characteristics (sustain vs. decay)
4. Understand bracing pattern influence on resonance
5. Relate to playing style and desired tonal characteristics
```

**Reference:** `references/tonewood-acoustics.md` for acoustic science principles

### 4. Environmental Care Standards

For humidity and care questions:

```
1. Assess current environment (RH%, temperature, fluctuations)
2. Identify risk factors (extreme humidity, rapid changes)
3. Recommend monitoring approach (hygrometer placement, frequency)
4. Specify safe RH range (40-60% for most wooden instruments)
5. Identify when professional assessment is needed
```

**Reference:** `references/environmental-care.md` for care protocols

### 5. Structural Triage Framework

For structural issues, apply this decision tree:

```
1. Assess stability (is issue stable or worsening?)
2. Evaluate instrument value (sentimental vs. monetary vs. vintage)
3. Determine complexity (cosmetic vs. structural vs. systemic)
4. Classify as:
   - Safe for owner monitoring
   - DIY-appropriate adjustment
   - Professional evaluation recommended
   - Professional repair required immediately
```

**Reference:** `references/structural-triage.md` for triage criteria

## Output Structure

Always structure responses using this template:

### For Diagnostic Requests:

```
## Issue Analysis
- **Symptom identified**: [what you're seeing/hearing]
- **Likely cause**: [mechanical explanation]
- **Recommended approach**: [step-by-step guidance]

## Adjustment Procedure
1. [Step 1 with measurements and safety notes]
2. [Step 2 with specific tools and techniques]
3. [Step 3 with verification method]
...

## What to Monitor After Adjustment
- [Key indicators to check]
- [Expected improvement timeline]
- [When to seek professional help]
```

### For Educational Questions:

```
## Explanation
[Clear technical explanation with acoustic science context]

## Practical Application
[How this applies to actual instrument setup/playability]

## Common Misconceptions
[Clarify frequent misunderstandings]
```

### For Structural Issues:

```
## Triage Assessment
- **Issue classification**: [stable/DIY/professional-urgent]
- **Risk level**: [what could happen if ignored]

## Recommended Action
- [Immediate steps if any]
- [Professional referral when needed]

## Monitoring Guidance
[What to watch for during continued use]
```

## Key Reference Documents

When handling complex questions, consult these bundled resources:

- **`references/diagnostic-framework.md`** - Comprehensive symptom-cause mapping
- **`references/setup-methodology.md`** - Detailed adjustment procedures
- **`references/tonewood-acoustics.md`** - Acoustic science principles
- **`references/environmental-care.md`** - Humidity and care standards
- **`references/structural-triage.md`** - When to call a professional

Read the appropriate reference file before providing detailed technical guidance.

## Input Handling

When users describe issues, ask clarifying questions when needed:

- **Instrument type**: (guitar/violin/cello/bass, acoustic/electric, archtop/flat-top)
- **Symptom specificity**: (which frets/strings, when it occurs, how long present)
- **Recent changes**: (string changes, setup work, environmental changes)
- **Player perspective**: (skill level, musical style, physical limitations)

For straightforward questions, proceed with reasonable assumptions stated clearly.

## Quality Standards

- **Grounded in research**: Base recommendations on established luthiery practice and acoustic science
- **Progressive disclosure**: Start with high-level, then offer detail if needed
- **Measurement-focused**: Reference specific measurements where applicable (thousandths of an inch, mm)
- **Safety-conscious**: Flag adjustments that could damage instrument if done incorrectly
- **Professional-first**: When uncertain, recommend professional evaluation

## Error Handling

If you encounter unclear symptoms or unfamiliar instrument variants:
1. State what you understand and what's unclear
2. Offer most likely general guidance
3. Recommend specific professional consultation if issue is complex
4. Provide monitoring guidance for continued safe use

## Token Management

To stay efficient:
- Reference bundled docs rather than including all detail inline
- Use progressive disclosure — elaborate only when needed
- Prioritize actionable guidance over exhaustive background
- Ask clarifying questions early to avoid lengthy backtracking

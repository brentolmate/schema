# SCHEMA

## What This Is

A meta-system that generates domain-specific methodology implementations for Claude Code. SCHEMA takes the proven patterns from GSD (externalized state, verification loops, agent specialization) and makes them replicable across any domain that requires sustained coherence over time—writing, music production, curriculum development, research, business planning, and beyond.

Where GSD solves context rot for code, SCHEMA solves methodology creation for everything else.

**Current State:** v1.0 shipped. The smallest system that can generate working methodology systems for multiple diverse domains has been successfully implemented and validated across three orthogonal cognitive modes (creative, technical, research).

## Core Value

The smallest system that can generate working methodology systems for multiple diverse domains—proving that "structure that enables structure" is a universal pattern, not a code-specific one.

**Hypothesis Validated:** The same six universal concepts (project, unit, phase, artifact, degradation, verification) map coherently to diverse domain terminologies while maintaining consistent structural patterns.

## Requirements

### Validated

- ✓ Conversational discovery interview that extracts domain understanding through thread-following (not checklists) — v1.0
- ✓ Universal concept extraction: project, unit, phase, artifact, degradation, verification — v1.0
- ✓ Template-based system architecture (provides structure consistency across domains) — v1.0
- ✓ LLM-driven domain content generation (agent prompts, verification criteria, interview flow) — v1.0
- ✓ Claude Code skill generation with valid frontmatter and command definitions — v1.0
- ✓ Subagent generation with scoped tool permissions and context budgets — v1.0
- ✓ Hook generation for session-start, post-tool-use, and verification gates — v1.0
- ✓ State file templates (PROJECT.md, STATE.md, ROADMAP.md, REQUIREMENTS.md, unit-level docs) — v1.0
- ✓ Installation mechanism to `~/.claude/skills/schema/{domain}/` — v1.0
- ✓ Validation that generated systems work end-to-end — v1.0
- ✓ Multi-domain proof (≥3 diverse domains with working generated systems) — v1.0

### Active

(None yet — planning v1.1)

### Out of Scope

- Preset library (book, album, course, etc.) — defer to v1.1 or v2
- Community registry and sharing mechanism — v2+
- System versioning and migration paths — v2+
- GSD ingestion/conversion — v2+
- Telemetry and pattern learning — v2+
- Visual system builder — beyond scope
- Multi-user collaboration — beyond scope

## Context

SCHEMA dogfoods its own patterns. The meta-system uses:
- **Meta-Discoverer**: Interviews user, extracts domain model (conversational thread-following)
- **Meta-Researcher**: Investigates methodologies, failure modes, tools in target domain
- **Meta-Architect**: Designs skills, subagents, hooks, templates from domain understanding
- **Meta-Generator**: Produces all files from architecture (hybrid: template structure + LLM content)
- **Meta-Validator**: Runs static and dynamic checks before installation

**Generation strategy:** Hybrid approach. Templates provide the structural skeleton (file layouts, command scaffolds, frontmatter structure). The LLM generates domain-specific content (agent prompts, verification criteria, interview questions, terminology).

**Why this matters:** People doing complex knowledge work across multiple AI sessions face a choice: wing it (inconsistent garbage), build custom systems (requires expertise they don't have), or force-fit code tools into non-code domains (friction and misalignment). SCHEMA gives them a fourth option: have SCHEMA generate a custom methodology system for their specific domain.

**v1.0 Shipped State:**
- 19,634 lines of TypeScript
- 162 tests passing (100%)
- Three proof domains installed: creative (Portfolio/Artwork), technical (API Development/Endpoint), research (Market Research/Study Activity)
- All 35 requirements satisfied

## Constraints

- **Claude Code compatibility**: All generated systems must use Claude Code's native skill/subagent/hook format — no custom formats or interpreters
- **No hand-editing required**: Users should never need to edit JSON or frontmatter unless they explicitly choose to
- **Context budget respect**: Generated systems must stay within specified context limits (state files sized appropriately)
- **Safety**: All generated skills must have scoped tool permissions; no auto-generated destructive tools (rm, curl, sudo)
- **Offline operation**: Core functionality must work without required network calls (research optional)
- **MVP scope**: v1 proves the concept with multi-domain generation; polish and expansion comes later

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Conversational vs. checklist interview | Checklists get answers to the wrong questions; thread-following surfaces what matters | ✓ Validated |
| Hybrid generation (templates + LLM) | Templates ensure structural consistency; LLM provides domain intelligence | ✓ Validated |
| Universal concepts (project/unit/phase/etc.) | These patterns are domain-agnostic; mapping them is how SCHEMA generalizes | ✓ Validated |
| Claude Code native format | Don't reinvent the wheel; leverage existing skill/subagent/hook system | ✓ Validated |
| Multi-domain proof as v1 criteria | Single domain could be a fluke; multi-domain proves the universal pattern | ✓ Validated |
| Custom Eta delimiters {{ }} | Prevent conflicts with YAML frontmatter in templates | ✓ Good |
| SHA256 for content comparison | More reliable than mtime for collision detection | ✓ Good |
| Inquirer for CLI prompts | Provides rich interactive experience with validation | ✓ Good |
| ES modules throughout | Modern Node.js, requires fileURLToPath for tests | ✓ Good |
| First-run tutorial with preset domains | Faster walkthrough than interactive prompts | ✓ Good |

---
*Last updated: 2026-01-28 after v1.0 milestone*

# SCHEMA

## What This Is

A meta-system that generates domain-specific methodology implementations for Claude Code. SCHEMA takes the proven patterns from GSD (externalized state, verification loops, agent specialization) and makes them replicable across any domain that requires sustained coherence over time—writing, music production, curriculum development, research, business planning, and beyond.

Where GSD solves context rot for code, SCHEMA solves methodology creation for everything else.

## Core Value

The smallest system that can generate working methodology systems for multiple diverse domains—proving that "structure that enables structure" is a universal pattern, not a code-specific one.

## Requirements

### Validated

(None yet — ship to validate)

### Active

- [ ] Conversational discovery interview that extracts domain understanding through thread-following (not checklists)
- [ ] Universal concept extraction: project, unit, phase, artifact, degradation, verification
- [ ] Template-based system architecture (provides structure consistency across domains)
- [ ] LLM-driven domain content generation (agent prompts, verification criteria, interview flow)
- [ ] Claude Code skill generation with valid frontmatter and command definitions
- [ ] Subagent generation with scoped tool permissions and context budgets
- [ ] Hook generation for session-start, post-tool-use, and verification gates
- [ ] State file templates (PROJECT.md, STATE.md, ROADMAP.md, REQUIREMENTS.md, unit-level docs)
- [ ] Installation mechanism to `~/.claude/skills/schema/{domain}/`
- [ ] Validation that generated systems work end-to-end
- [ ] Multi-domain proof (≥3 diverse domains with working generated systems)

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
| Conversational vs. checklist interview | Checklists get answers to the wrong questions; thread-following surfaces what matters | — Pending |
| Hybrid generation (templates + LLM) | Templates ensure structural consistency; LLM provides domain intelligence | — Pending |
| Universal concepts (project/unit/phase/etc.) | These patterns are domain-agnostic; mapping them is how SCHEMA generalizes | — Pending |
| Claude Code native format | Don't reinvent the wheel; leverage existing skill/subagent/hook system | — Pending |
| Multi-domain proof as v1 criteria | Single domain could be a fluke; multi-domain proves the universal pattern | — Pending |

---
*Last updated: 2026-01-21 after initialization*

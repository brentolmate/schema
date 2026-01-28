# Requirements: SCHEMA

**Defined:** 2026-01-21
**Core Value:** The smallest system that can generate working methodology systems for multiple diverse domains

## v1 Requirements

Requirements for initial release. Each maps to roadmap phases.

### Discovery & Interview

- [x] **DISC-01**: System conducts conversational thread-following interview (not checklist)
- [x] **DISC-02**: System extracts universal concepts: project, unit, phase, artifact, degradation, verification
- [x] **DISC-03**: System provides interactive CLI prompts with input validation
- [x] **DISC-04**: User confirms understanding before generation proceeds

### Template System

- [x] **TMPL-01**: System uses Eta 3.x template engine for code generation
- [x] **TMPL-02**: Templates support variable interpolation
- [x] **TMPL-03**: Templates support partial/component includes for composition
- [x] **TMPL-04**: Templates support basic logic (conditionals, loops)
- [x] **TMPL-05**: System provides hybrid generation (templates for structure + LLM for domain content)
- [x] **TMPL-06**: Template output produces valid Claude Code YAML frontmatter

### Generation

- [x] **GEN-01**: System generates SKILL.md with valid YAML frontmatter
- [x] **GEN-02**: System generates subagent definitions with scoped tool permissions
- [x] **GEN-03**: System generates hook JSON files (session-start, post-tool-use, verification gates)
- [x] **GEN-04**: System generates state file templates (PROJECT.md, STATE.md, ROADMAP.md, REQUIREMENTS.md)
- [x] **GEN-05**: System generates unit-level templates (CONTEXT.md, PLAN.md, SUMMARY.md)
- [x] **GEN-06**: System extracts and uses domain-specific vocabulary
- [x] **GEN-07**: System generates domain-specific verification criteria
- [x] **GEN-08**: System models degradation (how methodology breaks down over time)
- [x] **GEN-09**: Generated systems install to `~/.claude/skills/schema/{domain}/`

### Validation

- [x] **VALD-01**: System validates YAML frontmatter syntax
- [x] **VALD-02**: System validates JSON hook structure
- [x] **VALD-03**: System detects file collisions before installation
- [x] **VALD-04**: System provides static validation before installation
- [x] **VALD-05**: System provides dynamic validation (dry-run mode)
- [x] **VALD-06**: System warns about anti-patterns in generated configuration

### Installation

- [x] **INST-01**: Installation is idempotent (running twice doesn't break things)
- [x] **INST-02**: System provides helpful error messages (not technical failures)
- [x] **INST-03**: System supports dry-run mode (validate without touching filesystem)
- [x] **INST-04**: System shows preview/diff before writing files
- [x] **INST-05**: System supports rollback capability (undo failed generation)

### CLI

- [x] **CLI-01**: System provides --help flag with usage examples
- [x] **CLI-02**: System uses Inquirer-style interactive prompts
- [x] **CLI-03**: System provides progressive disclosure (simple first use, power features later)
- [x] **CLI-04**: All commands have clear namespacing (`/schema:*`)

### Multi-Domain Proof

- [x] **PROOF-01**: System generates working methodology for Domain 1
- [x] **PROOF-02**: System generates working methodology for Domain 2
- [x] **PROOF-03**: System generates working methodology for Domain 3
- [x] **PROOF-04**: All three domains are meaningfully different (not minor variations)
- [x] **PROOF-05**: Generated systems pass their own validation checks

## v2 Requirements

Deferred to future release. Tracked but not in current roadmap.

### Presets & Library

- **PRESET-01**: System provides preset library (book, album, course, research, strategy)
- **PRESET-02**: Users can save custom systems as presets

### System Management

- **MIGRATE-01**: System supports versioning and migration paths
- **MIGRATE-02**: System can export/import systems as packages
- **MIGRATE-03**: System provides registry for sharing systems

### GSD Integration

- **GSD-01**: System can ingest existing GSD installations
- **GSD-02**: System can convert GSD to SCHEMA format

### Advanced Features

- **TELE-01**: System provides opt-in telemetry for pattern learning
- **TELE-02**: System learns from successful patterns across users

## Out of Scope

Explicitly excluded. Documented to prevent scope creep.

| Feature | Reason |
|---------|--------|
| Visual system builder | Fundamentally different product; CLI-first is core to SCHEMA |
| Multi-user collaboration | Requires backend; complexity explosion; Git provides collaboration |
| GUI builders | Scriptability loss; CI/CD friction; accessibility issues |
| Runtime dependency | Generated systems should be self-contained |
| Custom file formats | Use target platform's native format (Claude Code skills, Markdown, JSON) |
| Pure LLM generation | Hallucinations; inconsistent structure; hybrid is required |
| Checklist interviews | Don't surface what actually matters; thread-following is required |

## Traceability

Which phases cover which requirements. Updated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| DISC-01 | Phase 1 | Complete |
| DISC-02 | Phase 1 | Complete |
| DISC-03 | Phase 1 | Complete |
| DISC-04 | Phase 1 | Complete |
| TMPL-01 | Phase 2 | Complete |
| TMPL-02 | Phase 2 | Complete |
| TMPL-03 | Phase 2 | Complete |
| TMPL-04 | Phase 2 | Complete |
| TMPL-05 | Phase 3 | Complete |
| TMPL-06 | Phase 2 | Complete |
| GEN-01 | Phase 2 | Complete |
| GEN-02 | Phase 2 | Complete |
| GEN-03 | Phase 2 | Complete |
| GEN-04 | Phase 2 | Complete |
| GEN-05 | Phase 2 | Complete |
| GEN-06 | Phase 3 | Complete |
| GEN-07 | Phase 3 | Complete |
| GEN-08 | Phase 1 | Complete |
| GEN-09 | Phase 4 | Complete |
| VALD-01 | Phase 4 | Complete |
| VALD-02 | Phase 4 | Complete |
| VALD-03 | Phase 4 | Complete |
| VALD-04 | Phase 4 | Complete |
| VALD-05 | Phase 4 | Complete |
| VALD-06 | Phase 4 | Complete |
| INST-01 | Phase 4 | Complete |
| INST-02 | Phase 6 | Complete |
| INST-03 | Phase 4 | Complete |
| INST-04 | Phase 4 | Complete |
| INST-05 | Phase 4 | Complete |
| CLI-01 | Phase 6 | Complete |
| CLI-02 | Phase 1 | Complete |
| CLI-03 | Phase 6 | Complete |
| CLI-04 | Phase 6 | Complete |
| PROOF-01 | Phase 5 | Complete |
| PROOF-02 | Phase 5 | Complete |
| PROOF-03 | Phase 5 | Complete |
| PROOF-04 | Phase 5 | Complete |
| PROOF-05 | Phase 5 | Complete |

**Coverage:**
- v1 requirements: 35 total
- Mapped to phases: 35
- Unmapped: 0

---
*Requirements defined: 2026-01-21*
*Last updated: 2026-01-21 after roadmap creation*

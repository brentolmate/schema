# Roadmap: SCHEMA

## Overview

SCHEMA is a meta-system that generates domain-specific methodology implementations for Claude Code. This roadmap progresses from foundational discovery and template generation through LLM-driven content creation, installation validation, and finally multi-domain proof. Each phase delivers a coherent capability: the discovery interview extracts domain understanding, templates provide structural consistency, LLM generation provides domain intelligence, validation ensures safety, and multi-domain proof validates the universal concept hypothesis.

## Phases

**Phase Numbering:**
- Integer phases (1, 2, 3): Planned milestone work
- Decimal phases (2.1, 2.2): Urgent insertions (marked with INSERTED)

Decimal phases appear between their surrounding integers in numeric order.

- [x] **Phase 1: Discovery & Domain Modeling** - Conversational interview that extracts universal concepts from domain experts
- [x] **Phase 2: Templates & Structural Generation** - Template system that produces valid Claude Code skill format
- [x] **Phase 3: LLM Content & Hybrid Pipeline** - Domain-specific content generation using LLM intelligence
- [x] **Phase 4: Validation & Installation** - Safety gates and installation to Claude Code skills directory
- [x] **Phase 5: Multi-Domain Proof** - Validation across three meaningfully different domains
- [x] **Phase 6: CLI Polish** - User experience refinement and iteration support

## Phase Details

### Phase 1: Discovery & Domain Modeling

**Goal**: System conducts conversational thread-following interview and extracts universal concepts (project, unit, phase, artifact, degradation, verification) from domain expert responses.

**Depends on**: Nothing (first phase)

**Requirements**: DISC-01, DISC-02, DISC-03, DISC-04, GEN-08, CLI-02

**Success Criteria** (what must be TRUE):
1. User runs CLI and enters conversational interview mode (not checklist)
2. Interview follows threads based on user responses, pursuing interesting branches
3. System extracts and displays the six universal concepts mapped to domain terminology
4. User confirms understanding before proceeding to generation

**Plans**: 4 plans in 4 waves

**Status:** ✅ Complete (2026-01-22)

Plans:
- [x] 01-01-PLAN.md — Project initialization + CLI scaffold + interview types
- [x] 01-02-PLAN.md — State manager + Inquirer prompts + thread follower + LLM client
- [x] 01-03-PLAN.md — Concept mapper + contradiction detector + IR serializer + validator
- [x] 01-04-PLAN.md — Interview orchestrator + CLI wiring + file persistence

---

### Phase 2: Templates & Structural Generation

**Goal**: Template system produces valid Claude Code YAML frontmatter and structural file skeletons.

**Depends on**: Phase 1 (Domain Model IR provides input for templates)

**Requirements**: TMPL-01, TMPL-02, TMPL-03, TMPL-04, TMPL-06, GEN-01, GEN-02, GEN-03, GEN-04, GEN-05

**Success Criteria** (what must be TRUE):
1. System renders Eta templates with variable interpolation
2. Generated SKILL.md files have valid YAML frontmatter parseable by Claude Code
3. Generated subagent definitions include scoped tool permissions
4. Generated hook JSON files follow Claude Code hook structure
5. State file templates (PROJECT.md, STATE.md, ROADMAP.md, REQUIREMENTS.md, unit-level) are created

**Plans**: 4 plans in 3 waves

**Status:** ✅ Complete (2026-01-22)

Plans:
- [x] 02-01-PLAN.md — Eta engine + view model transformation + template helpers
- [x] 02-02-PLAN.md — Template files (skills, agents, hooks, state)
- [x] 02-03-PLAN.md — Generators + validators (skill, agent, hook, state)
- [x] 02-04-PLAN.md — CLI generate command + end-to-end verification

---

### Phase 3: LLM Content & Hybrid Pipeline

**Goal**: LLM generates domain-specific content (agent prompts, verification criteria, domain vocabulary) combined with template structure.

**Depends on**: Phase 1 (Domain Model IR), Phase 2 (template structure)

**Requirements**: TMPL-05, GEN-06, GEN-07

**Success Criteria** (what must be TRUE):
1. System calls LLM with structured prompts based on Domain Model IR
2. Generated content uses domain-specific vocabulary extracted during discovery
3. Verification criteria are domain-specific (not generic placeholders)
4. Degradation modeling describes how the methodology breaks down over time
5. Hybrid pipeline produces complete files (template structure + LLM content)

**Plans**: 3 plans in 3 waves

**Status:** ✅ Complete (2026-01-22)

Plans:
- [x] 03-01-PLAN.md — Content generation infrastructure (prompts, generators, validator)
- [x] 03-02-PLAN.md — ViewModel enrichment + orchestrator integration
- [x] 03-03-PLAN.md — CLI --use-content flag + template updates + verification

---

### Phase 4: Validation & Installation

**Goal**: Static and dynamic validation before safe installation to Claude Code skills directory.

**Depends on**: Phase 2 (generated files to validate), Phase 3 (complete generated systems)

**Requirements**: VALD-01, VALD-02, VALD-03, VALD-04, VALD-05, VALD-06, GEN-09, INST-01, INST-03, INST-04, INST-05

**Success Criteria** (what must be TRUE):
1. System validates YAML frontmatter syntax before installation
2. System validates JSON hook structure before installation
3. System detects and warns about file collisions before overwriting
4. Dry-run mode validates without touching filesystem
5. System shows preview/diff before writing files
6. Installation to `~/.claude/skills/schema/{domain}/` succeeds
7. Rollback capability undoes failed installations

**Plans**: 4 plans in 4 waves

**Status:** ✅ Complete (2026-01-22)

Plans:
- [x] 04-01-PLAN.md — Validation infrastructure (anti-patterns, collision detection, diff viewer)
- [x] 04-02-PLAN.md — Installation components (backup manager, installer, path resolution)
- [x] 04-03-PLAN.md — CLI integration (install command, dry-run extension)
- [x] 04-04-PLAN.md — End-to-end verification (public API, integration tests)

---

### Phase 5: Multi-Domain Proof

**Goal**: Validate that SCHEMA generates working methodology systems across three meaningfully different domains.

**Depends on**: Phase 4 (installation working end-to-end)

**Requirements**: PROOF-01, PROOF-02, PROOF-03, PROOF-04, PROOF-05

**Success Criteria** (what must be TRUE):
1. System generates complete methodology for Domain 1
2. System generates complete methodology for Domain 2
3. System generates complete methodology for Domain 3
4. Three domains are meaningfully different (e.g., creative vs. technical vs. research)
5. Each generated system passes its own validation checks
6. User can use generated systems in Claude Code

**Plans**: 4 plans in 2 waves

**Status:** ✅ Complete (2025-01-27)

Plans:
- [x] 05-01-PLAN.md — Creative domain: interview → generate → install + test fixtures
- [x] 05-02-PLAN.md — Technical domain: interview → generate → install + test fixtures
- [x] 05-03-PLAN.md — Research domain: interview → generate → install + test fixtures
- [x] 05-04-PLAN.md — Multi-domain validation tests + PROOF.md comparison matrix

---

### Phase 6: CLI Polish

**Goal**: Refined user experience with helpful error messages, progressive disclosure, and clear command namespacing.

**Depends on**: Phase 5 (core functionality validated)

**Requirements**: CLI-01, CLI-03, CLI-04, INST-02

**Success Criteria** (what must be TRUE):
1. `--help` flag provides usage examples and clear documentation
2. First-time experience is simple (progressive disclosure hides power features)
3. All commands use `/schema:*` namespacing
4. Error messages are helpful (not technical failures)
5. CLI provides clear feedback at each stage

**Plans**: 4 plans in 4 waves

**Status:** ✅ Complete (2026-01-28)

Plans:
- [x] 06-01-PLAN.md — Config persistence + error categorization (conf, chalk, ora)
- [x] 06-02-PLAN.md — Command namespacing (interview/, generate/, install/ groups)
- [x] 06-03-PLAN.md — Help system (interactive wizard + contextual hints)
- [x] 06-04-PLAN.md — First-run tutorial + verification

---

## Progress

**Execution Order:**
Phases execute in numeric order: 1 -> 2 -> 3 -> 4 -> 5 -> 6

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Discovery & Domain Modeling | 4/4 | ✅ Complete | 2026-01-22 |
| 2. Templates & Structural Generation | 4/4 | ✅ Complete | 2026-01-22 |
| 3. LLM Content & Hybrid Pipeline | 3/3 | ✅ Complete | 2026-01-22 |
| 4. Validation & Installation | 4/4 | ✅ Complete | 2026-01-22 |
| 5. Multi-Domain Proof | 4/4 | ✅ Complete | 2025-01-27 |
| 6. CLI Polish | 4/4 | ✅ Complete | 2026-01-28 |

**Overall Progress:** 6/6 phases complete (100%)

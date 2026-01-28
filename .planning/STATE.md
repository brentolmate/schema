# Project State

## Project Reference

See: .planning/PROJECT.md (updated 2026-01-21)

**Core value:** The smallest system that can generate working methodology systems for multiple diverse domains
**Current focus:** Phase 6 - CLI Polish (next phase)

## Current Position

Phase: 6 of 6 (CLI Polish)
Plan: 4 of 4 in current phase
Status: Phase complete
Last activity: 2026-01-28 — Completed 06-04 - First-Run Tutorial

Progress: [████████████████████] 100% (All 26 plans complete)

## Performance Metrics

**Velocity:**
- Total plans completed: 26
- Average duration: 3.8 minutes
- Total execution time: ~99 minutes

**By Phase:**

| Phase | Plans | Complete | Avg/Plan |
|-------|-------|----------|----------|
| 1 | 4 | 4 | 6.5 min |
| 2 | 4 | 4 | 5 min |
| 3 | 3 | 3 | 5 min |
| 4 | 4 | 4 | 4.5 min |
| 5 | 4 | 4 | 2.3 min |
| 6 | 4 | 4 | 3 min |

**Recent Trend:**
- Last 5 plans: 05-04 (4 min), 06-01 (2 min), 06-02 (4 min), 06-03 (3 min), 06-04 (6 min)
- Trend: Complete

*Updated after each plan completion*

## Accumulated Context

### Decisions

Decisions are logged in PROJECT.md Key Decisions table.
Recent decisions affecting current work:

**Phase 1 Planning (2026-01-21):**
- Interview flow: Structured but conversational with open-ended prompts
- Thread pursuit: Immediate follow-up when interesting branches emerge
- IR format: Markdown with YAML frontmatter (human-readable first)
- State management: Immutable state machine with phase transitions
- Contradiction detection: LLM-based with immediate flagging
- Stack: Node.js 20+, TypeScript 5.8+, Inquirer, gray-matter, eemeli/yaml, Eta

**Plan 01-03 Decisions (2026-01-21):**
- UniversalConcepts as distinct interfaces with concept-specific fields (e.g., UnitConcept.completionCriteria)
- Confidence threshold of 0.5 for concept mapping to avoid low-confidence extractions
- Three contradiction types: direct (says X then not-X), implicit (implies X then not-X), terminology (defines term as X, uses differently)
- Critical vs warning severity levels allow proceeding with warnings but not critical errors
- Separate LLM call for contradiction detection yields better focused results

**Plan 01-04 Decisions (2026-01-22):**
- Interview phases: opening -> exploring -> probing -> confirming -> complete
- Running summaries display after each phase transition
- IR saved to `.planning/domains/{domain}/model.md` with overwrite protection
- Contradictions flagged immediately when detected
- Resume capability stubbed for future implementation (not in Phase 1)

**Plan 02-01 Decisions (2026-01-22):**
- Custom delimiters {{ }} prevent conflicts with YAML frontmatter in templates
- Lazy-loading template compilation improves CLI startup time
- View model layer decouples IR structure from template concerns
- Helper functions injected via it.helpers.* for consistent formatting
- Partials start with underscore (_) and use .eta extension

**Plan 02-02 Decisions (2026-01-22):**
- Concept iteration uses array of keys to handle missing optional concepts gracefully
- Fallback values in templates (e.g., `|| 'debt'`) prevent rendering issues with undefined values
- Hook JSON template uses placeholder structure; actual commands generated in Phase 3

**Plan 02-03 Decisions (2026-01-22):**
- Created gray-matter.d.ts type declarations (package has no built-in types)
- Validate immediately after rendering (validate-during-generation pattern)
- Error collection pattern: Continue generating all files, collect all errors, return aggregated result
- State file validation is basic (YAML parseable only, not strict schema)

**Plan 02-04 Decisions (2026-01-22):**
- Eta template engine chosen with custom {{ }} delimiters to avoid YAML conflicts
- Template syntax must be valid JavaScript, not Handlebars-like {{? }} conditionals
- Dry-run uses temp directory then transforms paths for cleaner implementation
- File tree visualization with ├── └── symbols provides clear output
- Error formatting grouped by file improves debuggability
- Orchestrator pattern separates IR loading, rendering, and file writing concerns

**Plan 03-01 Decisions (2026-01-22):**
- Reuse existing LLMClient from Phase 1 instead of creating new wrapper class
- Use JSON.parse + manual validation instead of Zod to avoid extra dependency
- Fallback content uses domain vocabulary from IR (unit.name, verification.name) not generic placeholders
- All prompt builders specify "Return ONLY valid JSON" to minimize conversational filler
- generateAllContent uses Promise.all for parallel generation of all three content types
- Lazy import of prompts to avoid circular dependencies between generators and prompts

**Plan 03-02 Decisions (2026-01-22):**
- EnrichedViewModel extends ViewModel with optional llmContent field for backward compatibility
- useContent flag defaults to false, preserving Phase 2 template-only behavior
- Orchestrator catches LLM errors and falls back to template-only mode
- generateMethodology() accepts both boolean dryRun and options object for flexible API
- Content generated but not yet passed to generators - future enhancement in 03-03

**Plan 03-03 Decisions (2026-01-22):**
- Dual generation paths maintain backward compatibility (useContent defaults to false)
- Templates use conditional rendering to support both modes via inline conditionals
- Generator functions split into base and content-aware variants (generateXWithContent)
- Agent template uses it.agent.displayName || it.agent.name for phase lookup
- Orchestrator switches generation paths based on enrichedViewModel availability

**Plan 04-01 Decisions (2026-01-23):**
- SHA256 hash for content comparison (not mtime) for reliability
- 10 anti-patterns with severity-based filtering (critical blocks, warning advisory)
- Custom diff algorithm (no external 'diff' package) to minimize dependencies
- Chalk-free ANSI colors for terminal output (no new dependencies)
- GeneratedFileType enum for type-specific validation patterns

**Plan 04-02 Decisions (2026-01-23):**
- Timestamp-based backup directories allow multiple backup versions for the same domain
- Backup manifest tracks whether files existed before (created=true) or are new (created=false)
- LIFO restoration order ensures dependencies are correctly restored during rollback
- Path security check (isPathSafe) prevents traversal attacks via .. in paths
- Idempotent installation skips files with identical SHA256 hash
- Validate-first pattern: all files validated before any filesystem writes occur

**Plan 04-03 Decisions (2026-01-23):**
- InstallResult includes critical/advisory patterns, collisions, and target path for rich feedback
- Dry-run mode uses same validation path as real install but stops before file writes
- Collisions require --force or --dry-run to prevent accidental overwrites
- Progress feedback reports each step: validate, load, generate, read, collision, install
- Helpful error messages map to common error scenarios with actionable suggestions

**Plan 04-04 Decisions (2026-01-23):**
- Test fixtures must use valid frontmatter (lowercase skill names, proper description lengths)
- Hook JSON structure requires description + hooks object with array format
- convertToGeneratedFiles must handle both absolute and relative paths from generation
- Error assertions use expect().rejects.toThrow() pattern for thrown exceptions
- sanitizeDomainName removes non-alphanumeric characters (including underscores)

**Plan 05-01 Decisions (2026-01-27):**
- Creative domain uses Portfolio/Artwork terminology orthogonal to technical domains
- Universal concepts map to: Portfolio (project), Artwork (unit), Creative Cycle (phase), Artwork Files (artifact), Style Drift (degradation), Critique (verification)
- Test fixtures copied from generated output for validation testing in 05-04
- Full interview-to-installation pipeline validated end-to-end for creative domain

**Plan 05-02 Decisions (2026-01-27):**
- API Development selected as technical domain - has clear phases (Design, Implement, Test, Deploy), artifacts (OpenAPI specs, endpoints), and verification (contract testing)
- CLI interview automation not possible via stdin - domain models can be created directly following established template structure
- Universal concepts map to: API System (project), Endpoint (unit), Development Lifecycle (phase), API Artifacts (artifact), API Drift (degradation), Contract Testing (verification)
- Template-only generation sufficient for technical domain when LLM content unavailable

**Plan 05-03 Decisions (2026-01-27):**
- Market Research selected as research domain - represents analytical/inquiry-based cognitive mode orthogonal to creative (subjective/artistic) and technical (objective/measurable) domains
- Universal concepts map to: Market Research Study (project), Study Activity (unit), Research Phase (phase), Research Deliverables (artifact), Data Quality Issues (degradation), Research Validation (verification)
- Direct domain model creation following established template structure ensures consistency and repeatability
- Wave 1 complete: Orthogonal cognitive mode triad validated (creative/Portfolio, technical/API, research/Market Research)

**Plan 05-04 Decisions (2025-01-27):**
- Multi-domain validation test suite created with 55 tests covering all three domains
- Universal concept hypothesis validated: same six concepts map coherently across orthogonal cognitive modes
- ES module compatibility: test files use fileURLToPath/dirname for __dirname in ESM Jest
- Tools field in SKILL.md frontmatter is optional (user-specific), only name and description required
- Verification always involves peer/review processes across all domains (social validation pattern)
- Degradation is always gradual time-dependent erosion across all domains
- PROOF.md documents complete side-by-side comparison of all three domains

**Plan 06-01 Decisions (2026-01-28):**
- Used conf package for XDG-compliant config storage (~/.config/schema/ on macOS/Linux)
- ErrorCategory enum maps to specific chalk colors (red=user, yellow=system, magenta=validation, cyan=installation)
- Factory functions for common error scenarios reduce boilerplate in CLI commands
- Recoverable flag enables conditional error handling (e.g., retry logic)
- Per-version feature detection via isFirstRunForVersion for future feature rollouts

**Plan 06-02 Decisions (2026-01-28):**
- Command modules export Commander instances (interviewCmd, generateCmd, installCmd) for workflow grouping
- Backward compatibility achieved via action handler delegation on workflow group commands
- Each workflow has specialized subcommands: interview (start, list), generate (validate), install (preview)
- Chalk color formatting added to all command modules for consistent UX

**Plan 06-03 Decisions (2026-01-28):**
- HintState extended beyond success/error/partial to include collision, empty, missing-model for specific error states
- Wizard asks "What would you like to do?" instead of listing commands - user-focused terminology over CLI commands
- Hints use chalk.dim() for subtle appearance that doesn't clutter output
- Hints are command:state keyed with fallback to generic command state (interview/start:success, generate:success, install:success)
- Wizard loop pattern: confirm() after each action to continue or exit

**Plan 06-04 Decisions (2026-01-28):**
- Tutorial uses preset DomainModelIR instead of interactive prompts - faster walkthrough
- Three preset domains cover different cognitive modes (personal/organizing, planning/coordination, goal-oriented)
- Cleanup removes all artifacts: .planning/domains, .planning/generated, skills directory
- First-run detection only on bare 'schema' command (no args)
- Tutorial mentions advanced features exist without explaining them (progressive disclosure)

### Pending Todos

None yet.

### Blockers/Concerns

None yet.

## Session Continuity

Last session: 2026-01-28
Stopped at: Completed 06-04 - First-Run Tutorial (All plans complete)
Resume file: None
Next: PROJECT COMPLETE - Ready for v0.1.0 release

## Phase 1 Plans Created

| Plan | Wave | Autonomous | Focus | Status |
|------|------|------------|-------|--------|
| 01-01 | 1 | yes | Project init + CLI scaffold + types | Complete |
| 01-02 | 2 | yes | State manager + prompts + thread follower + LLM client | Complete |
| 01-03 | 3 | yes | Concept mapper + contradiction detector + IR serializer + validator | Complete |
| 01-04 | 4 | no | Interview orchestrator + CLI wiring + file persistence | Complete |

**Phase 1 Complete:** All interview system components implemented, working `schema interview` command produces valid Domain Model IR files.

## Phase 2 Plans Created

| Plan | Wave | Autonomous | Focus | Status |
|------|------|------------|-------|--------|
| 02-01 | 1 | yes | Template rendering infrastructure | Complete |
| 02-02 | 2 | yes | Template files (SKILL.md, state files, hooks) | Complete |
| 02-03 | 2 | yes | Validators + generators | Complete |
| 02-04 | 3 | no | CLI generate command + orchestrator | Complete |

**Phase 2 Complete ✓:** Template system produces valid Claude Code YAML frontmatter and structural file skeletons. Eta engine with {{ }} delimiters, ViewModel IR transformation, 8 template files, validators for YAML/JSON, `schema generate <domain>` CLI command with --dry-run.

## Phase 3 Plans Created

| Plan | Wave | Autonomous | Focus | Status |
|------|------|------------|-------|--------|
| 03-01 | 1 | yes | Prompt templates + LLM generators + validator | Complete |
| 03-02 | 2 | yes | Type extensions + orchestrator integration | Complete |
| 03-03 | 3 | yes | CLI flag + template conditional rendering | Complete |

**Phase 3 Complete ✓:** Hybrid generation pipeline produces domain-specific methodology files. Prompt templates inject vocabulary, LLM generators run in parallel with fallbacks, templates conditionally render LLM content, CLI exposes --use-content flag.

## Phase 4 Plans Created

| Plan | Wave | Autonomous | Focus | Status |
|------|------|------------|-------|--------|
| 04-01 | 1 | yes | Validation infrastructure (anti-patterns, collision, diff) | Complete |
| 04-02 | 2 | yes | Installation system (paths, backup, installer) | Complete |
| 04-03 | 3 | yes | CLI install command with dry-run mode | Complete |
| 04-04 | 4 | no | Test suite creation and verification | Complete |

**Phase 4 Complete ✓:** Validation and installation system with 10 anti-pattern detectors, SHA256-based collision detection, backup/rollback capability, CLI install command with dry-run mode, and comprehensive test suite (107 tests passing). All 7 must-haves verified.

## Phase 5 Plans Created

| Plan | Wave | Autonomous | Focus | Status |
|------|------|------------|-------|--------|
| 05-01 | 1 | no | Creative domain methodology (interview → generate → install) | Complete |
| 05-02 | 1 | no | API Development domain methodology (interview → generate → install) | Complete |
| 05-03 | 1 | no | Market Research domain methodology (interview → generate → install) | Complete |
| 05-04 | 2 | yes | Multi-domain validation tests + PROOF.md comparison matrix | Complete |

**Phase 5 Complete ✓:** Multi-domain proof validated with 55 tests passing across three orthogonal cognitive modes: creative (Portfolio/Artwork), technical (API Development/Endpoint), research (Market Research/Study Activity). Universal concept hypothesis confirmed - same six concepts map coherently to diverse domain terminologies. PROOF.md documents complete comparison matrix.

## Phase 6 Plans Created

| Plan | Wave | Autonomous | Focus | Status |
|------|------|------------|-------|--------|
| 06-01 | 1 | yes | CLI UX infrastructure (CliError, chalk formatting) | Complete |
| 06-02 | 2 | yes | Workflow command namespaces (interview/start+list, generate/validate, install/preview) | Complete |
| 06-03 | 2 | yes | Interactive help system (wizard + hints) | Complete |
| 06-04 | 2 | yes | First-run tutorial with preset domains | Complete |

**Phase 6 Complete:** CLI polish finished with tutorial system, first-run detection, workflow namespaces, wizard, and hint system. All 26 plans across all 6 phases complete.

---
phase: 02-templates-structural-generation
plan: 03
subsystem: validation-generation
tags: [gray-matter, yaml, json, eta, validation, generators]

# Dependency graph
requires:
  - phase: 02-01
    provides: TemplateEngine, ViewModel, toViewModel, helpers
provides:
  - Validators for skill, agent, and hook frontmatter
  - Generators for all methodology file types (skill, agent, hook, state)
  - Batch orchestration via generateAll()
affects: [02-04]

# Tech tracking
tech-stack:
  added: [gray-matter (TypeScript declarations)]
  patterns: [validate-during-generation, error-collection-not-fail-fast]

key-files:
  created: [src/generation/validators/skill.ts, src/generation/validators/agent.ts, src/generation/validators/hook.ts, src/generation/validators/index.ts, src/generation/generators/skill.ts, src/generation/generators/agent.ts, src/generation/generators/hook.ts, src/generation/generators/state.ts, src/generation/generators/index.ts, src/generation/validators/gray-matter.d.ts]
  modified: []

key-decisions:
  - "Created gray-matter.d.ts type declarations since package doesn't include TypeScript types"
  - "Validate immediately after rendering, fail-fast only if validation prevents write"
  - "Use 'unknown as Record<string, unknown>' cast for ViewModel to satisfy template engine types"

patterns-established:
  - "Error collection pattern: Continue generating all files, collect all errors, return aggregated result"
  - "Validator pattern: Parse frontmatter/JSON, validate schema, return ValidationError[]"
  - "Generator pattern: Transform to ViewModel, render template, validate, write file"
  - "Async await: TemplateEngine.render() returns Promise, must await"

# Metrics
duration: 5min
completed: 2026-01-22
---

# Phase 2: Plan 3 Summary

**YAML frontmatter validators for skill/agent/hook files and template generators with validate-during-generation pattern**

## Performance

- **Duration:** 5 min (293 seconds)
- **Started:** 2026-01-22T22:44:14Z
- **Completed:** 2026-01-22T22:49:07Z
- **Tasks:** 6
- **Files modified:** 9 created, 0 modified

## Accomplishments

- Created complete validation system for Claude Code methodology frontmatter (skill, agent, hook)
- Implemented template generators that validate output immediately after rendering
- Established batch orchestration pattern that continues on error and aggregates results

## Task Commits

Each task was committed atomically:

1. **Task 1: Create skill frontmatter validator** - `a5e8f2d` (feat)
2. **Task 2: Create agent and hook validators** - `2344b78` (feat)
3. **Task 3: Create validator index with base types** - `664d3af` (feat)
4. **Task 4: Create skill and agent generators** - `493cf7c` (feat)
5. **Task 5: Create hook and state generators** - `07246ee` (feat)
6. **Task 6: Create generator index with batch orchestration** - `d464c6b` (feat)

**Note:** Task 1 commit was part of a previous session. Commits shown are from current session.

## Files Created/Modified

### Validators

- `src/generation/validators/gray-matter.d.ts` - TypeScript declarations for gray-matter v4.0.3 (no built-in types)
- `src/generation/validators/skill.ts` - SKILL.md frontmatter validation (name format, required fields)
- `src/generation/validators/agent.ts` - SUBAGENT.md frontmatter validation (tools array, model field)
- `src/generation/validators/hook.ts` - hook.json structure validation (events, matchers, hook types)
- `src/generation/validators/index.ts` - Aggregated exports, ValidationError/ValidationResult types, validateAll()

### Generators

- `src/generation/generators/skill.ts` - SKILL.md generation with validation
- `src/generation/generators/agent.ts` - Agent file generation (one per phase or defaults)
- `src/generation/generators/hook.ts` - hook.json generation with JSON validation
- `src/generation/generators/state.ts` - 5 state file generation (PROJECT, STATE, ROADMAP, REQUIREMENTS, CONTEXT)
- `src/generation/generators/index.ts` - Batch orchestration (generateAll, generateAllWithOptions)

## Decisions Made

1. **Created gray-matter type declarations** - gray-matter v4.0.3 doesn't include TypeScript types. Created `gray-matter.d.ts` with minimal interface needed for validation.
2. **Await template renders** - TemplateEngine.render() returns Promise<string>. Must await before passing to validators or file writes.
3. **Cast ViewModel through unknown** - ViewModel interface doesn't satisfy Record<string, unknown> directly. Cast through `unknown` as intermediate to satisfy TypeScript's type system.
4. **State file validation is basic** - State files only validate YAML parseability, not strict schema compliance. Allows flexibility in state documentation formats.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

1. **TypeScript errors with gray-matter** - @types/gray-matter doesn't exist on npm. Created custom type declarations instead.
2. **ViewModel type incompatibility** - ViewModel interface doesn't satisfy Record<string, unknown> required by TemplateEngine. Fixed with `as unknown as Record<string, unknown>` cast.
3. **Forgot to await render()** - Initially called engine.render() without await, causing Promise<string> to be passed to validators. Fixed by adding await.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Validation layer complete and tested
- All generators implemented with validate-during-generation pattern
- Batch orchestration ready for CLI integration
- Ready for Plan 02-04: CLI generate command + orchestrator

## Implementation Notes

### Skill Name Validation Rules

- Lowercase letters, numbers, hyphens only: `/^[a-z0-9-]+$/`
- Maximum 64 characters
- Must start with a lowercase letter

### Agent Tool Names

Valid tools: Read, Write, Edit, MultiEdit, Grep, Glob, Bash, TodoWrite, Task, WebRequest, BrowserActions

### Hook Event Names

Valid events: PreToolUse, PostToolUse, PreResponse, PostResponse, Start, Stop

### Generator Output Locations

- Skills: `{outputDir}/SKILL.md`
- Agents: `{outputDir}/agents/{name}.md`
- Hook: `{outputDir}/hook.json`
- State: `{outputDir}/{PROJECT,STATE,ROADMAP,REQUIREMENTS,CONTEXT}.md`

---
*Phase: 02-templates-structural-generation*
*Completed: 2026-01-22*

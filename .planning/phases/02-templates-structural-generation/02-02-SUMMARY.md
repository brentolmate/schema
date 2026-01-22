---
phase: 02-templates-structural-generation
plan: 02
subsystem: template-generation
tags: [eta, templates, yaml-frontmatter, json-hooks, state-files, view-model]

# Dependency graph
requires:
  - phase: 02-templates-structural-generation/02-01
    provides: Eta engine configuration, ViewModel transformation layer, helper functions, partial templates
provides:
  - SKILL.md template for Claude Code skills generation
  - Subagent definition template with YAML frontmatter
  - Hook JSON template for Claude Code hooks
  - State file templates (PROJECT.md, STATE.md, ROADMAP.md, REQUIREMENTS.md, unit-level)
affects: [02-templates-structural-generation/02-03, 02-templates-structural-generation/02-04]

# Tech tracking
tech-stack:
  added: []
  patterns: [eta-custom-delimiters, conditional-templates, loop-iteration, view-model-consumption]

key-files:
  created:
    - src/templates/skills/skill.md.eta
    - src/templates/agents/agent.md.eta
    - src/templates/hooks/hook.json.eta
    - src/templates/state/project.md.eta
    - src/templates/state/state.md.eta
    - src/templates/state/roadmap.md.eta
    - src/templates/state/requirements.md.eta
    - src/templates/state/unit.md.eta
  modified: []

key-decisions:
  - "Use {{ }} delimiters consistently across all templates (eta configuration from Plan 01)"
  - "Concept iteration uses array of keys to handle missing optional concepts gracefully"
  - "Hook JSON template uses placeholder structure for Phase 3 LLM content generation"

patterns-established:
  - "Pattern: Conditional sections using {{?condition}}...{{/}} for optional concepts (degradation, verification)"
  - "Pattern: Loop iteration using {{~array :item}}...{{~}} for arrays with proper newline handling"
  - "Pattern: ViewModel structure access via it.domain, it.concepts, it.helpers, it.meta"
  - "Pattern: Helper function calls for string formatting (slugify, capitalize, pluralize, formatList)"

# Metrics
duration: 12min
completed: 2026-01-22
---

# Phase 2: Templates & Structural Generation - Plan 02 Summary

**Eight Eta template files for generating Claude Code skills, subagent definitions, hook JSON, and state files using custom {{ }} delimiters with ViewModel data consumption**

## Performance

- **Duration:** 12 minutes
- **Started:** 2026-01-22
- **Completed:** 2026-01-22
- **Tasks:** 6
- **Files created:** 8 templates

## Accomplishments

- SKILL.md template with valid YAML frontmatter for Claude Code skills
- Subagent definition template with role-based content and workflow sequence
- Hook JSON template following Claude Code hook structure
- State file templates (PROJECT.md, STATE.md) for methodology documentation
- State file templates (ROADMAP.md, REQUIREMENTS.md) for tracking and standards
- Unit-level template for CONTEXT/PLAN/SUMMARY documentation

## Task Commits

Each task was committed atomically:

1. **Task 1: Create SKILL.md template** - `766613a` (feat)
2. **Task 2: Create subagent definition template** - `207dfbb` (feat)
3. **Task 3: Create hook JSON template** - `65fdc70` (feat)
4. **Task 4: Create PROJECT.md and STATE.md templates** - `379a32e` (feat)
5. **Task 5: Create ROADMAP.md and REQUIREMENTS.md templates** - `76cf463` (feat)
6. **Task 6: Create unit-level template** - `e4067ed` (feat)

**Plan metadata:** (pending)

## Files Created/Modified

### Created

- `src/templates/skills/skill.md.eta` - Claude Code SKILL.md template with frontmatter, concepts, usage
- `src/templates/agents/agent.md.eta` - Subagent definition template with role, workflow, verification
- `src/templates/hooks/hook.json.eta` - Claude Code hook JSON structure (PreToolUse/PostToolUse)
- `src/templates/state/project.md.eta` - PROJECT.md state file with core concepts, vocabulary, workflow
- `src/templates/state/state.md.eta` - STATE.md state file with current position, session continuity
- `src/templates/state/roadmap.md.eta` - ROADMAP.md state file with phases, progress, artifact outputs
- `src/templates/state/requirements.md.eta` - REQUIREMENTS.md state file with completion criteria, standards
- `src/templates/state/unit.md.eta` - Unit-level template for CONTEXT/PLAN/SUMMARY files

### Modified

None

## Decisions Made

1. **Concept iteration approach**: Used array of keys `['project', 'unit', 'phase', 'artifact', 'degradation', 'verification']` instead of direct object iteration to handle missing optional concepts gracefully without errors
2. **Fallback values in templates**: Used `||` operator for default values (e.g., `{{=it.concepts.degradation.name.toLowerCase() || 'debt'}}`) to prevent rendering issues when optional concepts are undefined
3. **Hook placeholder structure**: Created minimal valid JSON structure for hooks; actual hook commands will be generated in Phase 3 with LLM content

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- All 8 template files created and ready for Phase 02-03 (validators + generators)
- Templates correctly reference ViewModel structure from Plan 01
- Templates demonstrate both conditional `{{? }}...{{/}}` and loop `{{~ }}...{{~}}` syntax
- Ready for validator implementation (gray-matter frontmatter parsing, YAML/JSON schema validation)
- Ready for generator implementation (file-type-specific generators using these templates)

---
*Phase: 02-templates-structural-generation*
*Plan: 02*
*Completed: 2026-01-22*

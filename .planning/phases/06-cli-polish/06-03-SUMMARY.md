---
phase: 06-cli-polish
plan: 03
subsystem: cli
tags: [@inquirer/prompts, wizard, hints, interactive-help, chalk]

# Dependency graph
requires:
  - phase: 06-cli-polish
    provides: Workflow command namespaces (interview, generate, install), CliError formatting
provides:
  - Interactive wizard command for guided CLI help
  - Contextual hint system showing next steps after commands
  - Brief --help output with wizard suggestion
affects: []

# Tech tracking
tech-stack:
  added: []
  patterns: Contextual hints mapped to command:state pairs, wizard loop pattern for continuous interaction

key-files:
  created:
    - src/cli/hints.ts
    - src/commands/wizard.ts
  modified:
    - src/cli/index.ts
    - src/commands/interview.ts
    - src/commands/generate.ts
    - src/commands/install.ts

key-decisions:
  - "HintState extended beyond success/error/partial to include collision, empty, missing-model for specific error states"
  - "Wizard asks 'What would you like to do?' instead of listing commands - user-focused terminology"
  - "Hints use chalk.dim() for subtle appearance that doesn't clutter output"
  - "Hints are command:state keyed - interview/start:success, generate:success, install:success"

patterns-established:
  - "Hint context pattern: createHintContext(command, state, domain) returns HintContext"
  - "Wizard loop: confirm() after each action to continue or exit"
  - "Hint placeholder replacement: {bold}, {reset}, {green}, <domain> for dynamic styling"

# Metrics
duration: 3min
completed: 2026-01-28
---

# Phase 6: Interactive Help System Summary

**Interactive wizard with @inquirer/prompts asking "What would you like to do?" and contextual hint system showing next steps after each command**

## Performance

- **Duration:** 3 min
- **Started:** 2026-01-28T01:59:58Z
- **Completed:** 2026-01-28T02:02:45Z
- **Tasks:** 3
- **Files modified:** 6

## Accomplishments

- Hint registry with 10+ command:state mappings for contextual next-step guidance
- Interactive wizard with 8 action choices executing commands programmatically
- Hints integrated into all workflow commands (interview, generate, install)
- Brief --help output with wizard suggestion instead of verbose documentation

## Task Commits

Each task was committed atomically:

1. **Task 1: Create hint registry system** - `1b63d4d` (feat)
2. **Task 2: Create interactive wizard command** - `949e4a1` (feat)
3. **Task 3: Integrate wizard and hints into CLI** - `60762c2` (feat)

## Files Created/Modified

- `src/cli/hints.ts` - HintContext interface, HintRegistry type, showHint() function, HINTS mappings
- `src/commands/wizard.ts` - showWizard() with 8 action choices, command execution via @inquirer/prompts
- `src/cli/index.ts` - Added wizardCmd import and registration, addHelpText() for wizard suggestion
- `src/commands/interview.ts` - showHint() calls after interview start success/error, list empty state
- `src/commands/generate.ts` - showHint() calls after generate success/error, validate complete
- `src/commands/install.ts` - showHint() calls after install/preview success, collision errors

## Decisions Made

- Extended HintState type beyond basic success/error/partial to include collision, empty, missing-model for specific error states
- Wizard terminology focuses on user goals ("Create a new domain methodology") not CLI commands
- Hints use chalk.dim() for subtle, non-intrusive display that guides without overwhelming
- Hint registry uses command:state pattern for lookup with fallback to generic command state

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None - TypeScript compilation revealed missing HintState values (collision, empty, missing-model) which were added to support the planned hint mappings.

## Verification

1. TypeScript compiles without errors
2. HINTS registry has 10+ command:state mappings
3. showHint() function uses chalk.dim() for subtle display
4. schema wizard command available via CLI
5. --help output includes wizard suggestion
6. All workflow commands show contextual hints after completion

## Next Phase Readiness

- Interactive help system complete
- Ready for final CLI polish tasks (06-04: Help enhancement or tutorial)
- No blockers

---
*Phase: 06-cli-polish*
*Completed: 2026-01-28*

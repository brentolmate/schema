---
phase: 03-llm-content-&-hybrid-pipeline
plan: 03
subsystem: cli-integration
tags: [eta-templates, llm-content, conditional-rendering, enriched-view-model]

# Dependency graph
requires:
  - phase: 03-02
    provides: generateDomainContent(), EnrichedViewModel type, LLMContent interfaces
provides:
  - --use-content CLI flag for enabling LLM content generation
  - Templates updated with conditional rendering for LLM content
  - generateAllWithContent() for enriched view model generation
  - Full pipeline from CLI flag to template rendering
affects: [03-04, testing, documentation]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - Conditional template rendering with fallback for backward compatibility
    - EnrichedViewModel passed through generator chain
    - Dual generation paths (template-only vs hybrid)

key-files:
  created: []
  modified:
    - src/cli.ts - Added --use-content flag and orchestrator options
    - src/generation/orchestrator.ts - Added enriched view model path
    - src/generation/generators/index.ts - Added generateAllWithContent()
    - src/generation/generators/agent.ts - Added generateAgentFilesWithContent()
    - src/generation/generators/state.ts - Added generateStateFilesWithContent()
    - src/templates/agents/agent.md.eta - Conditional LLM content rendering
    - src/templates/state/requirements.md.eta - LLM verification criteria
    - src/templates/state/state.md.eta - LLM degradation modeling

key-decisions:
  - Dual generation paths maintain backward compatibility (useContent defaults to false)
  - Templates use conditional rendering to support both modes
  - Generator functions split into base and content-aware variants
  - Agent template uses it.agent.displayName || it.agent.name for phase lookup

patterns-established:
  - Conditional template pattern: {{= it.llmContent && ... ? 'LLM content' : 'fallback' }}
  - Content-aware generators follow naming convention: generateXWithContent()
  - Orchestrator switches generation paths based on enrichedViewModel availability

# Metrics
duration: 8min
completed: 2026-01-22
---

# Phase 3: Plan 3 Summary

**CLI flag exposes LLM content generation with templates updated for conditional rendering of domain-specific content**

## Performance

- **Duration:** 8 min
- **Started:** 2026-01-22T23:51:59Z
- **Completed:** 2026-01-22T23:59:00Z
- **Tasks:** 4
- **Files modified:** 8

## Accomplishments

- Added `--use-content` flag to `schema generate` command
- Updated orchestrator to generate and use EnrichedViewModel when flag is enabled
- Created content-aware generator variants for agents and state files
- Updated all target templates with conditional LLM content rendering

## Task Commits

Each task was committed atomically:

1. **Task 1: Add --use-content flag to CLI** - `f074bf2` (feat)
2. **Task 2: Update agent template for LLM content** - `9c114b0` (feat)
3. **Task 3: Update requirements template for LLM content** - `9d50955` (feat)
4. **Task 4: Update state template for degradation content** - `b8f501c` (feat)

## Files Created/Modified

### Modified
- `src/cli.ts` - Added --use-content option, pass useContent/onContentProgress to orchestrator
- `src/generation/orchestrator.ts` - Import toEnrichedViewModel, generate content when useContent=true, switch generation paths
- `src/generation/generators/index.ts` - Added generateAllWithContent() export and implementation
- `src/generation/generators/agent.ts` - Added generateAgentFilesWithContent() with displayName support
- `src/generation/generators/state.ts` - Added generateStateFilesWithContent()
- `src/templates/agents/agent.md.eta` - Conditional rendering for role, focus, workflow, verification
- `src/templates/state/requirements.md.eta` - Conditional rendering for verification criteria and degradation prevention
- `src/templates/state/state.md.eta` - Added Quality Monitoring section with LLM degradation content

## Decisions Made

- **Dual generation paths**: Created separate generateXWithContent() functions rather than modifying existing generators. This keeps template-only generation simple and fast while enabling hybrid mode when needed.
- **Conditional template rendering**: Templates use inline conditionals rather than separate template files. Single template serves both modes, reducing maintenance burden.
- **Phase name lookup**: Agent template uses `it.agent.displayName || it.agent.name` to handle both phase ordering names and default agent names.
- **Unused parameter prefix**: Used `_ir` prefix in generateStateFilesWithContent() since IR isn't directly used (enrichedViewModel contains all needed data).

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

**1. TypeScript unused parameter error in generateStateFilesWithContent**
- **Issue**: TypeScript error TS6133 for unused `ir` parameter
- **Resolution**: Prefixed parameter with underscore `_ir` to indicate intentionally unused

## Next Phase Readiness

- **CLI integration complete**: `schema generate <domain> --use-content` now works end-to-end
- **Templates ready**: All target templates support LLM content with proper fallbacks
- **Generator infrastructure**: Content-aware generators in place for hybrid generation
- **Ready for 03-04**: End-to-end testing and validation of generated output quality

---
*Phase: 03-llm-content-&-hybrid-pipeline*
*Completed: 2026-01-22*

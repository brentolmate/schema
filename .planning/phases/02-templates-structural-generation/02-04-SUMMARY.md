---
phase: 02-templates-structural-generation
plan: 04
type: summary
wave: 3
completed: 2026-01-22
duration: 45 minutes
commits: 3
tags: [eta, templates, cli, generation, orchestration]
---

# Phase 2 Plan 4: CLI Generate Command + Orchestrator Summary

## One-Liner

Implemented end-to-end generation pipeline with `schema generate <domain>` command supporting dry-run mode, orchestrating batch template generation from Domain Model IR with formatted file tree output.

## Achieved

### Core Deliverables

1. **GenerationOrchestrator class** (290 lines)
   - IR loading via `loadDomainModel()`
   - Batch generation via `generateAll()`
   - Output directory creation with subdirectories
   - Error formatting grouped by file
   - File tree visualization with ├── └── symbols
   - Dry-run preview mode
   - `generateMethodology()` convenience function

2. **Generation module exports** (38 lines)
   - Exports: `generateMethodology`, `GenerationOrchestrator`, `TemplateEngine`, all generators, all types
   - Clean API for CLI and external consumers

3. **CLI generate command** (45 lines added to cli.ts)
   - `schema generate <domain>` command
   - `--dry-run` option for validation without writing
   - Helpful error messages for common issues
   - Formatted output with file tree

### Generated Files

```
.planning/generated/{domain}/
├── SKILL.md                 # Claude Code skill definition
├── agents/
│   ├── {phase}.md          # Phase-specific agent files
│   └── ...
├── hooks/
│   └── hook.json           # Hook configuration
├── PROJECT.md               # Domain reference
├── STATE.md                 # Project state
├── ROADMAP.md               # Methodology roadmap
├── REQUIREMENTS.md          # Requirements specification
└── CONTEXT.md               # Unit-level context
```

## Deviations from Plan

### Auto-Fixed Issues

**1. [Rule 3 - Blocking] Template syntax incompatibility**
- **Found during:** Task 3 (CLI command testing)
- **Issue:** Templates used `{{?condition}}...{{/}}` conditional syntax and `{{~array :item}}...{{~}}` loop syntax which are not valid Eta template syntax
- **Root cause:** Templates were written for a different template engine (possibly Handlebars)
- **Fix Applied:**
  - Replaced all `{{?condition}}` with JavaScript ternary in `{{=condition ? 'text' : ''}}`
  - Replaced all loop syntax with `array.map()` or `array.join()`
  - Simplified multi-line template literals to avoid parsing conflicts
  - Created missing `context.md.eta` template
- **Files modified:** All 8 template files
- **Commit:** `fix(02-04): fix Eta template syntax and engine compilation`

**2. [Rule 3 - Blocking] Eta compile() binding issue**
- **Found during:** Task 1 (Template testing)
- **Issue:** `eta.compile()` returns a function that needs `this` context bound to the Eta instance
- **Fix:** Added `.bind(this.eta)` when using compiled templates
- **Files modified:** `src/generation/engine.ts`

**3. [Rule 3 - Blocking] Template path resolution in production**
- **Found during:** Task 1 (Template testing)
- **Issue:** Templates in `src/templates` not found from `dist/generation`
- **Fix:** Created `resolveDefaultTemplateDir()` function to correctly resolve template paths from compiled code
- **Files modified:** `src/generation/engine.ts`

**4. [Rule 3 - Blocking] Dry-run mode empty outputDir error**
- **Found during:** Task 3 (Dry-run testing)
- **Issue:** Generators tried to `mkdir('')` when dryRun=true passed empty string
- **Fix:** Use temp directory for dry-run mode, then transform paths back to relative names for display
- **Files modified:** `src/generation/orchestrator.ts`

**5. [Rule 3 - Blocking] Agent validation expecting array for tools**
- **Found during:** Task 3 (Generation testing)
- **Issue:** Agent validator expected `tools` to be an array, but template had string
- **Fix:** Changed `tools: Read, Write...` to `tools: ["Read", "Write"...]`
- **Files modified:** `src/templates/agents/agent.md.eta`

## Technical Decisions

### Template Engine Choice
- **Decision:** Use Eta with custom `{{ }}` delimiters (not default `% %`)
- **Rationale:** Avoids conflict with YAML frontmatter in templates
- **Trade-off:** Eta has less feature-rich syntax than Handlebars but works well for our use case

### Dry-Run Implementation
- **Decision:** Write files to temp directory even in dry-run mode, then strip paths
- **Rationale:** Reuses all generator code without modification
- **Trade-off:** Small I/O overhead for simpler, more maintainable code

### File Tree Visualization
- **Decision:** Use Unicode box-drawing characters (├── └──) for tree structure
- **Rationale:** Clear, visually appealing, works in terminal
- **Implementation:** Custom `formatFileTree()` method with depth-based indentation

## Key Links Established

| From | To | Via | Pattern |
|------|-----|-----|----------|
| orchestrator.ts | utils/fs.ts | loadDomainModel() | IR loading |
| orchestrator.ts | engine.ts | TemplateEngine class | Template rendering |
| orchestrator.ts | generators/index.ts | generateAll() | Batch generation |
| cli.ts | orchestrator.ts | GenerationOrchestrator | Entry point |

## Next Phase Readiness

**Status:** Phase 2 nearly complete. One plan remains (02-05 not started).

**Blockers:** None identified

**Recommended for Phase 3:**
1. Review generated methodology files for quality
2. Consider adding more sophisticated validation
3. Evaluate if additional template types are needed

## Metrics

- **Duration:** 45 minutes
- **Commits:** 3 (orchestrator, module index, template fixes)
- **Files Modified:** 12 source files, 8 template files
- **Lines Added:** ~400 lines
- **Tests Passed:**
  - `npm run build` - TypeScript compilation
  - `node dist/cli.js generate --help` - CLI help shows command
  - `node dist/cli.js generate test-domain --dry-run` - Dry-run with file tree
  - `node dist/cli.js generate test-domain` - Full generation with 10 files
  - SKILL.md validates with correct YAML frontmatter

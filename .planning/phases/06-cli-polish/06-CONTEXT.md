# Phase 6: CLI Polish - Context

**Gathered:** 2026-01-27
**Status:** Ready for planning

<domain>
## Phase Boundary

Refine the CLI user experience with helpful error messages, progressive disclosure, and clear command namespacing. This phase improves discoverability and usability but does not add new capabilities — the core functionality from Phases 1-5 remains unchanged.

</domain>

<decisions>
## Implementation Decisions

### First-time experience
- **Interactive tutorial** on first run, not just a welcome message
- **Full walkthrough** — guides user through one complete example domain (interview → generate → install)
- **Live execution** — tutorial creates real files, not a dry-run simulation
- **Always cleanup** — tutorial files are automatically removed after completion
- **User picks example domain** from 2-3 preset options (generic/neutral, relatable, etc.)
- **Re-runnable via flag** — `schema tutorial` or `--tutorial` for later access
- **Brief mention of advanced features** — tutorial notes that advanced flags exist but doesn't explain them

### Help system
- **Interactive wizard** as the primary help interface
- **Quick reference static --help** — not full documentation, just command overview
- **Wizard provides examples** — examples shown in interactive flow, not in static help
- **Always-show hints** — every command output includes a hint line at bottom for next steps

### Error messaging
- **Friendly/casual tone** — approachable, admits when things go wrong
- **Action-focused** — what happened + concrete next step (not full diagnostic, not minimal)
- **Auto-fix with confirmation** — for recoverable errors, offer to run fix command automatically
- **Categorized errors** — 3-4 distinct error types with different handling/presentation:
  - User errors (input validation, missing files)
  - System errors (LLM failures, network issues)
  - Validation errors (generated file problems)
  - Installation errors (collision, permissions)

### Command organization
- **Workflow-based groups** — commands organized by phase: `interview/*`, `generate/*`, `install/*`
- **Add workflow prefixes** — existing commands get prefixed (e.g., `schema interview/start`)
- **No aliases** — full command names only, avoid confusion
- **Advanced commands visible but de-emphasized** — shown in help but marked as advanced

### Claude's Discretion
- Exact wording of friendly error messages
- Interactive wizard UX flow and prompts
- Tutorial domain preset options
- Specific visual de-emphasis for advanced commands
- Hint message timing and placement

</decisions>

<specifics>
## Specific Ideas

- Tutorial should feel like a guided pair programming session, not a lecture
- Wizard should ask "What do you want to do?" not "Which command do you want?"
- Auto-fix offers should feel like a helper, not taking control
- Hints should be contextual to what just happened, not generic "try --help"

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

</deferred>

---

*Phase: 06-cli-polish*
*Context gathered: 2026-01-27*

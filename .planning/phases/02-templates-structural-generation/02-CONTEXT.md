# Phase 2: Templates & Structural Generation - Context

**Gathered:** 2026-01-22
**Status:** Ready for planning

<domain>
## Phase Boundary

Template system that produces valid Claude Code skill format files. Renders Eta templates with Domain Model IR to generate SKILL.md files (with YAML frontmatter), subagent definitions, hook JSON files, and state file templates (PROJECT.md, STATE.md, ROADMAP.md, REQUIREMENTS.md, unit-level).

Input: Domain Model IR from Phase 1
Output: Structural file skeletons in staging directory

</domain>

<decisions>
## Implementation Decisions

### Template Engine
- **Package:** `eta` (eta-dev/eta) — the popular Eta.js distribution with better TypeScript support
- **Delimiters:** Custom delimiters configured to avoid conflicts with YAML frontmatter-heavy files
- **Error handling:** Balanced approach — catch missing variables with helpful error messages, but don't fail on every undefined during development
- **Loading strategy:** Lazy loading — compile templates on first use for faster CLI startup, cache for subsequent renders

### File Structure
- **Template organization:** `templates/` with subdirectories by type
  - `templates/skills/` — SKILL.md templates
  - `templates/state/` — state file templates (PROJECT.md, STATE.md, etc.)
  - `templates/hooks/` — hook JSON templates
  - `templates/agents/` — subagent definitions
- **File naming:** Descriptive names with `.eta` extension (e.g., `skill.md.eta`, `project.md.eta`)
- **Output location:** `.planning/generated/{domain}/` — staging area before Phase 4 installation

### Variable Mapping
- **Architecture:** Lightweight view model layer between IR and templates
  - IR has domain-specific vocabulary (e.g., "sprint" vs "phase")
  - View model normalizes structure while preserving domain language
  - Prevents templates from needing deep IR knowledge
- **Null safety:** Partial safety model
  - Required UniversalConcepts (Project, Unit, Phase, Artifact) have defaults
  - Optional concepts (Degradation, Verification) default to null
  - Templates use conditionals for optional sections
- **Context richness:** Rich context with helper functions
  - Templates receive data + helpers (formatters, transformers)
  - E.g., slugify, capitalize, pluralize for domain vocabulary injection

### Validation Approach
- **Timing:** Validate during generation — parse YAML frontmatter immediately after rendering (fail fast)
- **Error handling:** Continue and collect all errors
  - Don't halt on first failure
  - Report all errors with file path, line number, specific problem
  - Exit non-zero if any errors
  - Partial output available for review
- **Depth:** Full schema validation
  - Not just YAML syntax
  - Validate structure matches Claude Code skill schema (known keys, types, patterns)

### Claude's Discretion
- Custom delimiter values (exact syntax)
- Helper function implementations and naming
- View model transformation details
- Schema validation implementation (library choice, strictness)
- Cache invalidation strategy for compiled templates

</decisions>

<specifics>
## Specific Ideas

- "Lazy loading makes sense for a CLI — startup time matters, and not all templates are needed in every run"
- "Staging in `.planning/generated/` matches best practice pattern of other code generation tools"
- "View model layer prevents templates from needing deep knowledge of IR structure"

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

</deferred>

---

*Phase: 02-templates-structural-generation*
*Context gathered: 2026-01-22*

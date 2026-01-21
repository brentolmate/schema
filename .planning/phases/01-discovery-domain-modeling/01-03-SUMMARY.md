---
phase: 01-discovery-domain-modeling
plan: 03
subsystem: extraction
tags: [concept-extraction, contradiction-detection, serialization, validation, yaml, markdown]

# Dependency graph
requires:
  - phase: 01-discovery-domain-modeling
    plan: 01-01
    provides: project scaffolding, type definitions
  - phase: 01-discovery-domain-modeling
    plan: 01-02
    provides: interview state management, LLM client wrapper, thread following
provides:
  - Concept extraction from conversation to universal concepts (project, unit, phase, artifact, degradation, verification)
  - Contradiction detection with 3 types (direct, implicit, terminology) and user-friendly flagging
  - Domain Model IR serialization to/from Markdown with YAML frontmatter
  - Model validation for completeness checking before Phase 2 generation
affects: [01-04, 02-template-generation]

# Tech tracking
tech-stack:
  added: [gray-matter, yaml]
  patterns: [LLM-based extraction, frontmatter serialization, progressive validation]

key-files:
  created:
    - src/extraction/concept-mapper.ts
    - src/extraction/contradiction-detector.ts
    - src/modeling/serializer.ts
    - src/modeling/validator.ts
  modified:
    - src/interview/types.ts (added UniversalConcepts, concept-specific types)
    - src/extraction/llm-client.ts (cleaned imports)

key-decisions:
  - "UniversalConcepts as distinct interfaces (ProjectConcept, UnitConcept, etc.) with concept-specific fields"
  - "Confidence threshold of 0.5 for concept mapping to avoid low-confidence extractions"
  - "YAML frontmatter for IR storage (human-readable prose + parseable data)"
  - "Critical vs warning severity levels allow proceeding with warnings but not critical errors"
  - "Contradiction detector uses separate LLM call for focused analysis"
  - "Three contradiction types from research: direct, implicit, terminology"

patterns-established:
  - "Pattern: LLM-based extraction with JSON response parsing for structured data"
  - "Pattern: Frontmatter serialization using gray-matter for Markdown+YAML files"
  - "Pattern: Validation with severity levels (critical/error/warning) for staged enforcement"
  - "Pattern: Conversation state as immutable updates with phase transitions on contradictions"

# Metrics
duration: 7min
completed: 2026-01-21
---

# Phase 1: Plan 3 - Concept Mapper + Contradiction Detector + IR Serializer + Validator Summary

**Concept extraction from conversation to 6 universal concepts, LLM-based contradiction detection with user-friendly flagging, Domain Model IR serialization to Markdown+YAML, and completeness validation for Phase 2 gatekeeping**

## Performance

- **Duration:** 7 min
- **Started:** 2026-01-21T23:19:00Z
- **Completed:** 2026-01-21T23:26:00Z
- **Tasks:** 4
- **Files modified:** 6

## Accomplishments

1. **Concept extraction and mapping** - Maps domain expert responses to 6 universal concepts (project, unit, phase, artifact, degradation, verification) with confidence-based filtering
2. **Contradiction detection** - LLM-based detection of 3 contradiction types with user-friendly flagging and resolution workflow
3. **IR serialization** - Converts Domain Model IR to human-readable Markdown with parseable YAML frontmatter
4. **Model validation** - Completeness checking with severity levels to gate Phase 2 generation

## Task Commits

Each task was committed atomically:

1. **Task 1: Implement concept mapper** - `aa32371` (feat)
2. **Task 2: Implement contradiction detector** - `aa35c5d` (feat)
3. **Task 3: Implement IR serializer** - `dabbda3` (feat)
4. **Task 4: Implement model validator** - `2f7ed09` (feat)

## Files Created/Modified

### Created
- `src/extraction/concept-mapper.ts` - Extracts concepts from messages, maps to universals, enriches with domain-specific fields
- `src/extraction/contradiction-detector.ts` - Detects inconsistencies (direct/implicit/terminology), formats warnings, manages resolution
- `src/modeling/serializer.ts` - Serializes IR to Markdown+YAML, parses back, generates prose summaries
- `src/modeling/validator.ts` - Validates completeness, checks required fields, scores completeness, suggests next steps

### Modified
- `src/interview/types.ts` - Added UniversalConcepts interface, concept-specific types (ProjectConcept, UnitConcept, etc.)
- `src/extraction/llm-client.ts` - Cleaned up unused imports

## Decisions Made

1. **UniversalConcepts as distinct interfaces** - Each concept type has its own interface with specific fields (e.g., UnitConcept has completionCriteria, PhaseConcept has ordering). This enables type-safe concept enrichment and validation.

2. **Confidence threshold of 0.5** - Concept mappings below 50% confidence are excluded to avoid forcing incorrect mappings. User clarification is preferred over wrong assumptions.

3. **YAML frontmatter for IR storage** - Using gray-matter for human-readable Markdown prose with embedded YAML frontmatter. Prose for humans, structure for machines.

4. **Three contradiction types from research** - Direct (says X, then not-X), implicit (implies X, then not-X), terminology (defines term as X, uses differently). Maps to inconsistency detection research.

5. **Critical vs warning severity** - Critical errors block Phase 2; warnings allow proceeding. Users can choose to override but are informed of risks.

6. **Separate LLM call for contradiction detection** - Focused system prompt yields better results than trying to combine extraction and contradiction checking in one call.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

**Type compatibility issue with gray-matter**
- **Issue:** gray-matter's GrayMatterFile type incompatible with direct property access
- **Resolution:** Created local FrontmatterData interface for type casting and proper property access

**Duplicate function declaration**
- **Issue:** checkRecommendedFields function was declared twice in validator.ts
- **Resolution:** Removed duplicate and consolidated warning checks into single function

## Authentication Gates

None encountered.

## Next Phase Readiness

**Ready for Plan 01-04 (Interview Orchestrator):**
- Concept mapper ready to extract from conversation messages
- Contradiction detector ready to flag inconsistencies during interview
- IR serializer ready to write domain model files
- Validator ready to gate progress to Phase 2

**Integration points for 01-04:**
- orchestrator should call extractConcepts after each user message
- detectContradictions should run on message history changes
- serializeToMarkdown called when user confirms model
- validateCompleteness gates progression to Phase 2

**Blockers:** None

---
*Phase: 01-discovery-domain-modeling*
*Completed: 2026-01-21*

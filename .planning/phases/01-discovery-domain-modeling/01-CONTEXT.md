# Phase 1: Discovery & Domain Modeling - Context

**Gathered:** 2026-01-21
**Status:** Ready for planning

## Phase Boundary

Conduct a conversational interview that extracts universal concepts (project, unit, phase, artifact, degradation, verification) from domain experts and maps them to domain-specific terminology. The interview produces a Domain Model IR that feeds into template generation in Phase 2.

## Implementation Decisions

### Interview Flow
- **Opening**: Structured but conversational — guide through domains with specific prompts while maintaining natural dialogue flow
- **Thread pursuit**: Immediate follow-up — dig deep while context is hot when expert mentions something interesting
- **Completion criteria**: User confirmation — show what was learned, user confirms/revises before proceeding
- **Contradictions**: Flag immediately — "Earlier you said X, now you're saying Y — help me understand the difference"

### Concept Extraction
- **Extraction approach**: Mixed — direct questions for unclear concepts, inference when expert uses suggestive language
- **Ordering**: Natural flow — follow how the expert describes their work, don't impose top-down or bottom-up structure
- **Tricky concepts** (degradation, verification): Direct probing — ask explicitly: "How do you know when work is complete? What signals deterioration?"
- **Mapping confirmation**: Document and move on — record mappings as stated, let user correct at confirmation stage

### User Interaction
- **Interface feel**: Chat with purpose — feels like chatting with a thoughtful colleague who asks good questions
- **Progress visibility**: Running summary — periodically show "Here's what I understand so far" during conversation
- **Revision capability**: Revise anytime — "Wait, go back — I didn't mean that" — jump back and correct immediately
- **Prompt style**: Open invitations — "Tell me about..." "Walk me through..." "How do you think about..."

### Output Representation
- **IR format**: Human-readable summary — prose description with embedded structure, readable first, parseable second
- **Confirmation display**: Full IR + summary — show complete mapping and natural language summary
- **IR persistence**: Save as file — write to disk (e.g., `.planning/domains/{domain}/model.md`) for later use

### Claude's Discretion
- Exactly when to show running summaries (frequency)
- Precise file location and naming for saved IR files
- How to organize examples during IR generation
- Prompt phrasing variations for different expert personalities
- Visual formatting of the IR display

## Specific Ideas

- No specific product references — this is foundational infrastructure
- Interview should feel like a conversation, not an interrogation
- The goal is to capture the expert's mental model, not force them into ours

## Deferred Ideas

None — discussion stayed within phase scope.

---

*Phase: 01-discovery-domain-modeling*
*Context gathered: 2026-01-21*

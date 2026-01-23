# Phase 5: Multi-Domain Proof - Context

**Gathered:** 2026-01-23
**Status:** Ready for planning

<domain>
## Phase Boundary

Validate that SCHEMA generates working methodology systems across three meaningfully different domains. Execute the full pipeline (interview → generate → install) for each domain and confirm each produces a working, usable system. Verify the universal concept hypothesis: the same six concepts (project, unit, phase, artifact, degradation, verification) map coherently to diverse domain terminologies.

</domain>

<decisions>
## Implementation Decisions

### Domain Selection
- Three domains: Creative (visual arts/creative practice), Technical (Claude's choice), Research (business/market research)
- Strategy: Creative vs Technical vs Research — orthogonal cognitive modes for maximum proof value
- All three domains generated fresh from interviews — cleanest proof, no reuse of existing test fixtures
- Claude's discretion: Choose specific technical domain that best stress-tests the universal concept mapping

### Validation Approach
- Comprehensive automated test suite covering all three levels
- Multi-tier validation: Structural (valid YAML/parseable), Functional (skill runs end-to-end), Conceptual (six universal concepts map correctly)
- Isolated + cross-domain: Each domain tested independently AND cross-domain patterns verified
- Tiered pass/fail: Critical path tests must pass; advisory tests may fail with documentation

### Documentation Format
- PROOF.md at project root — single comparison matrix showing all three domains side-by-side
- Complete audit trail: Interview IR, generated files, test output for each domain
- Markdown table format for readability and version control
- Columns include domain name, interview summary, 6 concepts mapped, generated artifacts, test results

### Failure Handling
- All-or-nothing: All three domains must pass for phase completion — fix failures until all pass
- If core system bug: Fix in core, retry all three domains to verify fix works across board
- Retry documentation: 05-PROOF-RETRIES.md captures each retry cycle separately from main proof doc
- Distinguish failure types: Core bugs (fix + retry all), bad domain model (re-interview), template issues (fix + regenerate), test faults (fix test)

### Claude's Discretion
- Specific technical domain choice
- Exact test coverage thresholds (what's critical vs advisory)
- Detailed structure of PROOF.md comparison matrix

</decisions>

<specifics>
## Specific Ideas

- Orthogonal cognitive modes (creative/technical/research) better than similar domains for proving universality
- All-or-nothing because partial success doesn't actually prove the universal concept hypothesis
- Documenting retries separately keeps PROOF.md clean while preserving learning from failures

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

</deferred>

---

*Phase: 05-multi-domain-proof*
*Context gathered: 2026-01-23*

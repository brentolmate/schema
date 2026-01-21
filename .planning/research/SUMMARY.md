# Project Research Summary

**Project:** SCHEMA - Meta-system for generating domain-specific methodology implementations
**Domain:** Meta-system generators / Code scaffolding / AI-augmented CLI tools
**Researched:** 2026-01-21
**Confidence:** MEDIUM

## Executive Summary

SCHEMA is a meta-system that builds systems—specifically, methodology systems in Claude Code skill format. Research across scaffolding tools, template engines, and workflow automation platforms indicates that successful meta-system generators combine **deterministic structure** (templates) with **domain-specific intelligence** (LLM-generated content). Pure template generators produce rigid, generic outputs; pure LLM generation hallucinates syntax and produces inconsistent structures. The winning approach is a hybrid architecture where templates guarantee valid Claude Code formats while LLMs provide domain-specific prompts, verification criteria, and terminology.

The recommended approach follows a **pipeline architecture** with six distinct stages: Discovery (conversational interview), Modeling (universal concept extraction), Architecture (skill/agent/hook design), Generation (template + LLM hybrid), Validation (syntax/structure checks), and Installation. Critical risks include API hallucination (LLMs generating invalid Claude Code syntax), the interview-to-understanding gap (failing to extract what actually matters), and template rigidity (producing semantically incorrect outputs). Mitigation strategies include maintaining a canonical syntax reference, iterative refinement with user confirmation, and template composition rather than monolithic templates.

## Key Findings

### Recommended Stack

The research strongly recommends **Node.js 20+ LTS with TypeScript 5.8+** as the foundation. Node.js is required for Claude Code plugins and provides native `fs/promises` API. TypeScript 5.8+ supports template literal types for compile-time template validation. Both work offline with zero network dependencies.

For code generation, **Eta 3.x** is recommended over EJS, Handlebars, and Nunjucks. Benchmarks show Eta is faster than EJS and Handlebars while offering EJS-like syntax and async support for LLM-driven content. For YAML frontmatter handling, **eemeli/yaml 2.x+** is recommended over js-yaml for better security and TypeScript support. The CLI should use **Commander 12.x** for command parsing and **Inquirer 9.x+** for interactive prompts.

**Core technologies:**
- **Node.js 20+ LTS / TypeScript 5.8+**: Runtime with native fs/promises, template literal types — required for Claude Code plugins, offline-capable
- **Eta 3.x**: Template rendering — fastest 2025 option, async support, EJS-like syntax
- **eemeli/yaml 2.x+**: YAML parse/stringify — better security than js-yaml, TypeScript-first
- **Commander 12.x**: CLI command parsing — lightweight, TypeScript-native, zero sub-dependencies
- **Inquirer 9.x+**: Interactive prompts — mature ecosystem, rich question types for domain interviews

### Expected Features

Meta-system generators must provide **table stakes** features to feel complete: template-based generation, interactive prompts, input validation, partial/component includes, variable interpolation, file output control, help documentation, idempotency, basic logic in templates, and meaningful error messages. For meta-systems specifically, discovery mechanism, concept extraction, output validation, and customization hooks are essential.

**Must have (table stakes):**
- **Template-based generation** — users expect consistent output structure (industry standard since Yeoman)
- **Interactive conversational discovery** — thread-following interviews surface domain nuance that checklists miss
- **Universal concept extraction** — mapping to project/unit/phase/artifact/degradation/verification concepts
- **Basic validation** — frontmatter syntax and file structure checks before installation
- **Claude Code skill generation** — native format output (SKILL.md with YAML frontmatter)
- **At least 2 working domain systems** — proof of multi-domain capability

**Should have (competitive):**
- **Hybrid generation** — templates for structure + LLM for content (pure templates are rigid, pure LLM hallucinates)
- **Native platform integration** — generate directly to Claude Code format vs generic code
- **Preview/diff before write** — see what will be generated before committing
- **Dry-run mode** — validate without touching filesystem

**Defer (v2+):**
- **Preset library** — premature optimization; distracts from core generation proof
- **System versioning/migration** — needs real-world usage patterns first
- **GSD ingestion/conversion** — implies stability we don't have yet
- **Visual system builder** — fundamentally different product

### Architecture Approach

The recommended architecture is a **pipeline with intermediate representation**. Six stages process user input through discovery, modeling, architecture design, generation, validation, and installation. Each stage has clear responsibilities and testable boundaries. The **Domain Model IR** serves as the single source of truth—all downstream generation reads from this intermediate representation.

**Major components:**
1. **Discovery Layer** — conversational interview with thread-following that pursues interesting branches (not fixed checklists)
2. **Modeling Layer** — maps interview input to universal concepts (project/unit/phase/artifact/degradation/verification)
3. **Architecture Layer** — designs skills, agents, hooks, and state file templates from domain model
4. **Generation Layer** — hybrid approach: templates provide structure, LLM generates domain-specific content
5. **Validation Layer** — static analysis, syntax checking, collision detection before installation
6. **Installation Layer** — copies to `~/.claude/skills/schema/{domain}/` with collision resolution

### Critical Pitfalls

The most significant risks identified across research:

1. **API Hallucination & Invalid Syntax** — LLMs generate code referencing non-existent Claude Code commands or malformed syntax. **Avoid:** Maintain canonical syntax reference, use structured generation, implement post-generation validation.

2. **Interview-to-Understanding Gap** — interactive interview fails to extract the right information, leading to systems that don't match user needs. **Avoid:** Iterative refinement with understanding summaries, follow-up questions based on domain heuristics, user approval before generation.

3. **Template Rigidity vs. Domain Diversity** — templates too rigid for diverse domains, producing semantically incorrect or useless outputs. **Avoid:** Template composition (small composable patterns), conditional sections, domain-specific template selection heuristics.

4. **Recursion Trap in Self-Referential Systems** — SCHEMA dogfooding itself creates recursive loops or incomprehensible self-referential structures. **Avoid:** Clear boundaries (SCHEMA generates methodology systems, not SCHEMA-like generators), never dogfood SCHEMA to build SCHEMA.

5. **Generic Output = Low Value** — generated methodologies so generic they provide no real value. **Avoid:** Domain-specific validation, customization checkpoints, generate concrete examples not placeholders.

## Implications for Roadmap

Based on research, suggested phase structure:

### Phase 1: Core Data Structures & Discovery
**Rationale:** The Domain Model IR is foundational—everything depends on it. Discovery can be built independently and validates the universal concept mapping approach.

**Delivers:**
- TypeScript types for Domain Model IR (UniversalConcepts interface)
- Interview orchestrator with thread-following logic
- Concept mapper from interview transcripts to universal concepts
- Initial validation of the concept extraction approach

**Addresses:** Template-based generation, interactive conversational discovery, universal concept extraction (from FEATURES.md)

**Avoids:** Recursion trap (by establishing clear boundaries early), generic output (by enforcing domain-specific concept mapping)

### Phase 2: Template System & Structural Generation
**Rationale:** Templates provide the deterministic structure. Build structural templates before adding LLM content generation—you need to validate that templates produce valid Claude Code format first.

**Delivers:**
- Eta templates for SKILL.md (with YAML frontmatter)
- Eta templates for subagent definitions
- Eta templates for hooks.json
- Template composition system (base templates, domain-specific extensions)
- Static validation of template output (YAML parsing, frontmatter structure)

**Addresses:** Basic validation, Claude Code skill generation, preview/diff capability

**Uses:** Eta 3.x, eemeli/yaml (from STACK.md)

**Avoids:** API hallucination (templates guarantee valid structure), template rigidity (via composition)

### Phase 3: LLM Content Generation & Hybrid Pipeline
**Rationale:** Now that templates produce valid structure, add LLM-generated content for domain-specific prompts, verification criteria, and terminology. This is where the "domain intelligence" lives.

**Delivers:**
- Content generator that calls LLM with structured prompts
- Hybrid generation pipeline (template structure + LLM content)
- Domain-specific prompt engineering for each universal concept
- Token budgeting and context management

**Addresses:** Hybrid generation, domain vocabulary extraction, multi-domain proof

**Uses:** LLM API, Domain Model IR from Phase 1

**Avoids:** Generic output (LLM generates domain-specific content)

### Phase 4: Installation & Validation Gates
**Rationale:** Installation needs validated files—this phase pulls everything together and ensures what we generate actually works in Claude Code.

**Delivers:**
- Static analyzer for generated files
- Syntax checker for YAML/frontmatter
- Collision detection and resolution for existing files
- Installation to `~/.claude/skills/schema/{domain}/`
- Rollback capability

**Addresses:** Dry-run mode, rollback capability, output validation

**Uses:** Commander for CLI, fs/promises for file operations

**Avoids:** Installation fragility (defensive permission handling)

### Phase 5: Multi-Domain Proof
**Rationale:** SCHEMA's core differentiator is universal concept mapping across domains. This phase validates that the system actually works across diverse domains.

**Delivers:**
- Complete methodology systems for at least 2 distinct domains
- Documentation of generated systems
- Domain-specific template variations (if needed)
- Validation that universal concepts map correctly

**Addresses:** Multi-domain proof, native platform integration

### Phase 6: CLI Polish & Iteration Support
**Rationale:** After core functionality works, add user experience improvements that make the tool pleasant to use and support iteration.

**Delivers:**
- Commander-based CLI with help documentation
- Edit-interview-regenerate loop
- User confirmation at key stages
- Better error messages and recovery suggestions

**Addresses:** Help documentation, error messages, rollback

### Phase Ordering Rationale

- **Dependencies:** Discovery (Phase 1) produces the Domain Model IR that Architecture (Phase 2-3) consumes. Templates (Phase 2) must produce valid structure before LLM content (Phase 3) is added. Installation (Phase 4) needs validated files from earlier phases.
- **Risk mitigation:** Early phases address the most critical pitfalls (API hallucination via templates, recursion trap via clear boundaries, generic output via domain-specific concept mapping).
- **Validation points:** Each phase produces testable outputs—Phase 1 validates concept extraction, Phase 2 validates structural correctness, Phase 3 validates domain intelligence, Phase 4 validates installation success.

### Research Flags

**Phases likely needing deeper research during planning:**
- **Phase 1 (Discovery):** Thread-following interview techniques have limited documentation—conversational interview design requires primary research and iteration.
- **Phase 3 (LLM Content):** Domain-specific prompt engineering for each universal concept is unexplored territory—will need experimentation to find effective prompt patterns.
- **Phase 5 (Multi-Domain):** Choosing the right domains for proof is critical—need research on which domains best validate the universal concept hypothesis.

**Phases with standard patterns (skip research-phase):**
- **Phase 2 (Templates):** Eta templating, YAML frontmatter, and file generation are well-documented with established patterns.
- **Phase 4 (Installation):** File system operations, collision detection, and installation scripts have standard approaches in Node.js ecosystem.
- **Phase 6 (CLI):** Commander and Inquirer are mature libraries with extensive examples and patterns.

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | HIGH | Claude Code formats verified against official docs; Node.js fs/promises is standard; Eta recommendation based on benchmarks; Inquirer is mature with 2M+ weekly downloads |
| Features | MEDIUM | Scaffolding/tool patterns well-established; universal concept extraction has academic support but limited production examples; conversational interview techniques have sparse documentation |
| Architecture | HIGH | Pipeline architecture is well-documented (Yeoman, Cookiecutter); intermediate representation pattern has strong precedent in code generation |
| Pitfalls | MEDIUM | API hallucination well-documented in academic literature; template rigidity supported by research; recursion trap is theoretical but logically sound |

**Overall confidence:** MEDIUM

The core technology choices and architectural patterns have strong precedent and documentation. The main areas of uncertainty are:
1. **Conversational interview design** — limited documentation on thread-following vs checklist approaches
2. **Universal concept mapping** — academic support but few production examples
3. **Multi-domain validation** — depends on choosing appropriate domains for proof

### Gaps to Address

- **Thread-following interview techniques**: Limited available documentation on implementing conversational interviews that pursue interesting branches. Handle through: iterative prototyping, user testing with domain experts.
- **Domain selection for multi-domain proof**: Research doesn't prescribe which domains to use for initial validation. Handle through: choose domains with clearly different methodologies (e.g., software development vs. scientific research vs. creative workflow).
- **LLM prompt patterns for concept extraction**: No established patterns for extracting specific universal concepts from interviews. Handle through: experimentation during Phase 3, establish prompt patterns through iteration.

## Sources

### Primary (HIGH confidence)
- [Claude Code Skills Documentation](https://code.claude.com/docs/en/skills) — skill frontmatter format, command syntax
- [Claude Code Hooks Documentation](https://code.claude.com/docs/en/hooks) — hook events and structure
- [Node.js File System Documentation](https://nodejs.org/api/fs.html) — fs/promises API
- [Effective TypeScript Principles 2025](https://blog.dennisokeeffe.com/blog/2025-03-16-effective-typescript-principles-in-2025) — TypeScript 5.8 patterns
- [Yeoman Generator Runtime](https://yeoman.io/authoring/running-context) — pipeline architecture and run loop
- [Inquirer.js GitHub](https://github.com/SBoudrias/Inquirer.js) — 2M+ weekly downloads, mature library

### Secondary (MEDIUM confidence)
- [Template Engine Performance Comparison](https://javascript.plainenglish.io/the-battle-of-express-js-templating-engines-which-is-the-fastest-1623a6140e56) — Eta vs EJS vs Handlebars benchmarks
- [Code Scaffolding Tools Comparison](https://overctrl.com/code-scaffolding-tools-which-one-should-you-choose/) — Plop.js, Yeoman, Hygen patterns
- [Comparing HTML Preprocessor Features](https://css-tricks.com/comparing-html-preprocessor-features/) — template engine feature matrix
- [A Guide to Code Generation - Federico Tomassetti](https://tomassetti.me/code-generation/) — code generation patterns
- [Hallucination in LLM-Based Code Generation](https://arxiv.org/pdf/2508.11257) — API hallucination research
- [eemeli/yaml GitHub](https://github.com/eemeli/yaml) — active maintenance, TypeScript support

### Tertiary (LOW confidence)
- [Principles of Universal Conceptual Modeling](https://www.researchgate.net/publication/370211052_Principles_of_universal_conceptual_modelating) — academic support for universal concepts, limited production examples
- [Top Low-Code AI Workflow Automation Tools](https://www.vellum.ai/blog/top-low-code-ai-workflow-automation-tools) — market trends, fast-moving space
- [The Self-Testing Loop](https://medium.com/@anirudhgangwal/the-self-testing-loop-how-i-used-ai-to-build-its-own-development-tools-200695abba88) — recursion trap theoretical, needs validation

---
*Research completed: 2026-01-21*
*Ready for roadmap: yes*

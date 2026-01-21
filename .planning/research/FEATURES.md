# Feature Landscape

**Domain:** Meta-systems (systems that build systems)
**Researched:** 2026-01-21
**Overall confidence:** MEDIUM

## Executive Summary

Meta-systems sit at the intersection of code generators, template engines, workflow automation tools, and domain-specific language (DSL) generators. Based on research across scaffolding tools ([Plop.js, Yeoman, Hygen](https://overctrl.com/code-scaffolding-tools-which-one-should-you-choose/)), template engines ([Nunjucks, Handlebars, Liquid](https://css-tricks.com/comparing-html-preprocessor-features/)), and low-code AI workflow platforms ([Vellum, n8n, Zapier](https://www.vellum.ai/blog/top-low-code-ai-workflow-automation-tools)), clear patterns emerge in what users expect versus what differentiates products.

**Key insight:** The meta-system space is evolving from static template-based generation toward AI-augmented, interactive discovery. Winners combine conversational interfaces with rigorous structural validation.

---

## Table Stakes

Features users expect in any system-building tool. Missing these makes the product feel incomplete or broken.

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| **Template-based generation** | Users expect consistent output structure, not random generation | Medium | Industry standard since Yeoman; Handlebars/EJS are norms ([overctrl comparison](https://overctrl.com/code-scaffolding-tools-which-one-should-you-choose/)) |
| **Interactive prompts** | CLI generators must ask questions, not just accept flags | Low | Inquirer.js patterns are table stakes for Node tools ([NPM Inquirer](https://www.npmjs.com/package/inquirer)) |
| **Input validation** | Invalid inputs must fail fast with helpful errors | Low | Validate function is standard expectation |
| **Partial/component includes** | Composability is fundamental to templates | Low | 14/15 template engines support includes ([CSS-Tricks comparison](https://css-tricks.com/comparing-html-preprocessor-features/)) |
| **Variable interpolation** | Templates must accept dynamic data | Low | Universal except Markdown (100% except 1 engine) |
| **File output control** | Users need to specify where files go | Low | Path specification is basic expectation |
| **Help/documentation** | Users must understand how to use the tool | Medium | README, examples, or --help flag |
| **Idempotency** | Running twice shouldn't break things | Medium | Safe re-run is expected for generators |
| **Error messages** | Failures must explain what went wrong | Medium | Not "Error: EEXIST" but "File already exists: use --force to overwrite" |
| **Basic logic in templates** | Conditionals and loops are expected | Low | All major engines support logic except Mustache's philosophy |

### Table Stakes for Meta-Systems Specifically

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| **Discovery mechanism** | Must understand the target domain before generating | High | Can be interview, file scan, or API ingestion |
| **Concept extraction** | Must identify domain entities and relationships | High | LLMs now make this feasible vs manual mapping |
| **Output validation** | Generated systems must be checked before use | Medium | Static checks (syntax) + optionally dynamic (dry-run) |
| **Customization hooks** | Users need to extend/override generation | Medium | Partial templates, custom generators |

---

## Differentiators

Features that set products apart in this space. Not expected by default, but highly valued.

### Platform-Level Differentiators

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| **Conversational discovery** | Thread-following interviews surface domain nuance that checklists miss | High | Claude Code interactive mode is the gold standard; differs from Inquirer's fixed prompts |
| **Universal concept mapping** | Mapping domain-specific terms to universal constructs (project/unit/phase/artifact) enables cross-domain generation | High | This is SCHEMA's core differentiator; no existing tool does this explicitly |
| **Hybrid generation** | Templates for structure + LLM for content gives consistency AND domain intelligence | Medium | Pure templates = rigid; pure LLM = hallucinations; hybrid = best of both |
| **Native platform integration** | Generating directly to Claude Code skills/subagents format vs generic code | Medium | Avoids "build then migrate" friction; zero-install experience |
| **Multi-domain proof** | Working across 3+ diverse domains proves universal pattern applicability | High | Most generators are single-domain (React, Angular, etc.) |
| **Validation gates** | Static + dynamic checks before installation prevent broken systems | Medium | Similar to n8n's testing emphasis but for system generation |

### Experience-Level Differentiators

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| **Progressive disclosure** | Simple first use, power features revealed over time | Medium | Zapier excels here; advanced features don't overwhelm beginners |
| **Preview before write** | See what will be generated before committing | Low | Low complexity, high user value |
| **Dry-run mode** | Validate without touching filesystem | Low | Essential for confidence in generators |
| **Rollback capability** | Undo generation if something goes wrong | Medium | Version control integration or generated rollback script |
| **Diff output** | Show what changes (Git-style) before applying | Medium | Advanced but very valued in enterprise |

### Intelligence-Level Differentiators

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| **Domain vocabulary extraction** | Automatically learn and use domain terminology | High | LLMs make this newly feasible |
| **Anti-pattern detection** | Warn about common mistakes in the target domain | High | Requires research + pattern matching |
| **Verification criteria generation** | Create domain-appropriate validation checks | High | Part of SCHEMA's universal concept set |
| **Context budget awareness** | Generate systems that respect token limits | Medium | Critical for LLM-based systems |
| **Degradation modeling** | Understand how methodology breaks down over time | High | Universal concept unique to SCHEMA |

---

## Anti-Features

Features to explicitly NOT build. Common mistakes in this domain.

| Anti-Feature | Why Avoid | What to Do Instead |
|--------------|-----------|-------------------|
| **Checklist interviews** | Ask questions that don't matter; miss what actually matters | Thread-following conversational discovery that pursues interesting tangents |
| **Pure LLM generation** | Hallucinations; inconsistent structure; non-reproducible | Hybrid: templates for structure, LLM for domain content |
| **Custom file formats** | Lock-in; tooling friction; maintenance burden | Use target platform's native format (Claude Code skills, Markdown, JSON) |
| **GUI builders** | Scriptability loss; CI/CD friction; accessibility issues | CLI-first with optional GUI layer if needed |
| **Preset libraries in v1** | Premature optimization; distracts from core generation proof | Build one great generator, then add presets |
| **Multi-user collaboration** | Requires backend; complexity explosion; not core to generation | Single-user CLI, Git for collaboration if needed |
| **Visual programming** | Doesn't scale; hard to version control; learning cliff | Text-based everything, visualizations optional |
| **Proprietary templating language** | Learning burden; limited ecosystem; vendor lock-in | Use established engine (Handlebars, Nunjucks, EJS) |
| **Runtime dependency** | Generator shouldn't be needed to use generated output | Generate self-contained systems |
| **Auto-destructive operations** | Generators that auto-generate rm -rf or similar | Scope all generated tools to read-only or user-confirmed destructive actions |

### Anti-Patterns in Interview Design

| Anti-Pattern | Why Avoid | Alternative |
|--------------|-----------|-------------|
| Fixed question trees | Don't adapt to domain specifics | Thread-following: pursue interesting tangents |
| Required vs optional labeling | Creates false hierarchy; users skip optional | Ask everything naturally; let LLM weight importance |
| Checkbox feature selection | Users don't know what features imply | Conversational explanation of tradeoffs |
| Upfront complexity choice | Users can't assess their own needs | Start simple, expand based on responses |
| Technical jargon in prompts | Assumes knowledge user may not have | Use user's terminology; map internally |

---

## Feature Dependencies

```
Discovery Interview
        ↓
Universal Concept Extraction
        ↓
Template Architecture Selection
        ↓
LLM Content Generation
        ↓
Validation (Static + Dynamic)
        ↓
Installation
```

**Critical paths:**
1. `Discovery → Concept Extraction`: Without good discovery, concept mapping is garbage-in-garbage-out
2. `Template Architecture → Validation`: Templates determine what static checks are possible
3. `Validation → Installation`: Failed validation must block installation

**Parallelizable:**
- Research phase can run parallel to initial discovery
- Static validation can run while LLM generates content
- Multiple domain systems can be generated independently

---

## MVP Recommendation

For MVP (v1), prioritize table stakes plus core differentiators:

**Must have (blocking without):**
1. Template-based generation (Handlebars or EJS)
2. Interactive conversational discovery (thread-following, not checklist)
3. Universal concept extraction (project, unit, phase, artifact, degradation, verification)
4. Basic validation (frontmatter syntax, file structure)
5. Claude Code skill generation (native format)
6. At least 2 working domain systems (proof of multi-domain)

**Should have (degrade gracefully if missing):**
1. Preview/diff before write
2. Dry-run mode
3. Basic error recovery with helpful messages
4. Domain vocabulary extraction
5. 3rd domain system (strengthens proof)

**Defer to post-MVP:**
1. Preset library - nice to have but distracts from core proof
2. System versioning/migration - needs real-world usage patterns first
3. GSD ingestion/conversion - implies stability we don't have yet
4. Telemetry and learning - requires user base
5. Visual system builder - fundamentally different product

---

## Complexity Assessment

| Feature | Implementation Complexity | Validation Complexity | User Complexity |
|---------|--------------------------|----------------------|-----------------|
| Templates | Low | Low | Low |
| Interactive prompts | Low | Low | Low |
| Input validation | Low | Low | Low |
| Conversational discovery | High | High | Low |
| Universal concept extraction | High | High | Medium |
| LLM content generation | Medium | High | Low |
| Validation gates | Medium | High | Low |
| Native platform integration | Medium | Medium | Low |
| Multi-domain proof | High | High | High |
| Preview/diff | Low | Low | Low |
| Rollback | Medium | Medium | Medium |

**Complexity hotspots:** Conversational discovery, universal concept extraction, multi-domain validation. These deserve focused research phases.

---

## Sources

### Scaffolding & Generators
- [Code Scaffolding Tools: Which One Should You Choose?](https://overctrl.com/code-scaffolding-tools-which-one-should-you-choose/) (overctrl, Feb 2025) - Plop.js, Yeoman, Hygen comparison
- [NPM Compare: Hygen vs Plop vs Yeoman](https://npm-compare.com/hygen,plop,sao,yeoman-generator) - Feature matrix
- [Inquirer.js](https://www.npmjs.com/package/inquirer) - Interactive CLI prompts standard

### Template Engines
- [Comparing HTML Preprocessor Features](https://css-tricks.com/comparing-html-preprocessor-features/) (CSS-Tricks, 2021) - Comprehensive feature comparison across 15 engines
- [NPM Compare: Template Engines](https://npm-compare.com/ejs,handlebars,liquidjs,mustache,nunjucks,pug,twig) - Direct feature comparison

### Workflow Automation
- [Top Low-Code AI Workflow Automation Tools](https://www.vellum.ai/blog/top-low-code-ai-workflow-automation-tools) (Vellum AI, Dec 2025) - 2026 landscape analysis
- [AI Coding Emerging Trends](https://medium.com/ai-software-engineer/12-ai-coding-emerging-trends-that-will-dominate-2026-dont-miss-out-dae9f4a76592) - Market direction

### DSL & Meta-Modeling
- [Basics of Meta Modeling for Domain Models](https://goto40.github.io/self-dsl/basics/) (self-dsl)
- [A Universal Prompting Strategy for Extracting Process Information](https://arxiv.org/html/2407.18540v1) (arXiv, July 2024)
- [Principles of Universal Conceptual Modeling](https://www.researchgate.net/publication/370211052_Principles_of_universal_conceptual_modelating) (ResearchGate)

### CLI & Interactive Tools
- [Claude Code Interactive Mode](https://code.claude.com/docs/en/interactive-mode) - Conversational CLI gold standard
- [OpenAI Codex CLI Features](https://developers.openai.com/codex/cli/features/) - AI-assisted CLI patterns
- [Interactive CLI Prompts in Go](https://dev.to/tidalcloud/interactive-cli-prompts-in-go-3bj9) - Cross-platform patterns

### Confidence Notes
- **HIGH confidence:** Template engine features (CSS-Tricks comprehensive comparison), scaffolding tool patterns (well-established space)
- **MEDIUM confidence:** Workflow automation trends (market moving quickly), universal concept extraction (academic support but limited production examples)
- **LOW confidence:** Specific conversational interview techniques (limited documentation on thread-following vs checklist approaches; requires primary research)

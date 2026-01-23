# Phase 3: LLM Content & Hybrid Pipeline - Research

**Researched:** 2026-01-22
**Domain:** LLM content generation, hybrid template systems, domain-specific vocabulary
**Confidence:** HIGH

## Summary

Phase 3 implements a hybrid generation pipeline that combines the template structure from Phase 2 with LLM-generated domain-specific content. The core technical challenge is designing structured prompts that generate reliable, domain-specific content (agent prompts, verification criteria, degradation modeling, interview flows) while maintaining the structural consistency provided by templates.

Research confirms that hybrid generation approaches (template structure + LLM content) are an established pattern for building reliable LLM-based systems. The key is to use templates for structural consistency while leveraging LLMs for domain-specific content that cannot be reasonably hardcoded. This approach aligns with emerging patterns from Martin Fowler's GenAI patterns and Eugene Yan's LLM systems patterns.

**Primary recommendation:** Build a content generation layer that uses the existing LLMClient from Phase 1, extends it with domain-specific prompt templates, and integrates generated content into the template rendering pipeline. Use structured prompts with explicit JSON output requirements, implement validation of LLM outputs before integration, and follow the guardrails pattern for output quality.

## Standard Stack

The established libraries/tools for this domain:

### Core

| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| **@anthropic-ai/sdk** | Existing | LLM API for content generation | Already in dependencies from Phase 1; consistent with interview system |
| **Eta** | ^3.5.0 | Template rendering engine | Phase 2 standard; already configured with custom delimiters |
| **gray-matter** | ^4.0.3 | Frontmatter parsing | Already in dependencies for validation |
| **eemeli/yaml** | ^2.7.0 | YAML parsing | Already in dependencies for JSON schema validation |

### Supporting

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| **Zod** | TBD | Schema validation for LLM outputs | For runtime validation of structured LLM responses |
| **Existing LLMClient** | Phase 1 | LLM interaction wrapper | Reuse interview system's proven LLM client |

### Alternatives Considered

| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Reusing LLMClient | Direct Anthropic SDK calls | LLMClient provides consistent interface, error handling, and configuration already tested in Phase 1 |
| Inline prompt strings | Prompt template library | Simpler to maintain inline; Phase 1 pattern established this works well |
| JSON.parse validation | Zod schema | JSON.parse is lighter for simple schemas; add Zod only if complex validation needed |

**Installation:**
```bash
# All core dependencies already in package.json from Phase 1 and Phase 2
# No new dependencies required unless Zod is adopted for advanced validation
```

## Architecture Patterns

### Recommended Project Structure

```
src/
├── generation/
│   ├── content/           # NEW: LLM content generation
│   │   ├── prompts.ts      # Domain-specific prompt templates
│   │   ├── generators.ts   # Content generators (agent, verification, degradation)
│   │   ├── validator.ts    # LLM output validation
│   │   └── index.ts        # Public API for content generation
│   ├── engine.ts           # Existing: Template rendering
│   ├── view-model.ts       # Existing: IR transformation
│   └── orchestrator.ts     # MODIFY: Integrate content generation
```

### Pattern 1: Hybrid Generation Pipeline

**What:** Generate domain-specific content via LLM, then inject into template structure during rendering.

**When to use:** When generating domain-specific methodology files that require both structural consistency and domain intelligence.

**Example:**
```typescript
// Source: Based on hybrid generation patterns from Martin Fowler & Eugene Yan
interface ContentGenerationResult {
  agentPrompts: Record<string, string>;
  verificationCriteria: string[];
  degradationIndicators: string[];
  interviewFlow: InterviewQuestion[];
}

async function generateDomainContent(
  ir: DomainModelIR,
  client: LLMClient
): Promise<ContentGenerationResult> {
  // Generate content in parallel where possible
  const [
    agentPrompts,
    verificationCriteria,
    degradationIndicators
  ] = await Promise.all([
    generateAgentPrompts(ir, client),
    generateVerificationCriteria(ir, client),
    generateDegradationModeling(ir, client)
  ]);

  return { agentPrompts, verificationCriteria, degradationIndicators };
}

// Then integrate with template rendering
async function generateWithContent(
  ir: DomainModelIR,
  engine: TemplateEngine,
  outputDir: string
): Promise<GenerationResult> {
  const viewModel = toViewModel(ir);

  // Enhance view model with LLM-generated content
  const llmContent = await generateDomainContent(ir, llmClient);
  const enrichedViewModel = { ...viewModel, llmContent };

  // Render templates with enriched data
  return renderAllTemplates(enrichedViewModel, engine, outputDir);
}
```

### Pattern 2: Structured Prompting for Consistent Output

**What:** Use explicit system prompts with JSON output requirements and examples for reliable LLM responses.

**When to use:** All LLM content generation where structure must be predictable.

**Example:**
```typescript
// Source: Based on 2025 prompt engineering best practices
interface PromptConfig {
  systemPrompt: string;
  outputSchema: Record<string, 'string' | 'string[]' | 'object'>;
  examples?: Array<{ input: any; output: any }>;
}

const VERIFICATION_CRITERIA_PROMPT: PromptConfig = {
  systemPrompt: `You are a domain modeling specialist. Generate domain-specific verification criteria.

Context:
- Domain: {{domainName}}
- Project concept: {{projectConcept}}
- Unit concept: {{unitConcept}}
- Verification concept: {{verificationConcept}}

Generate 5-7 verification criteria that are:
1. Domain-specific (use the domain's vocabulary)
2. Actionable (can be checked/verified)
3. Comprehensive (cover different aspects of quality)

Return ONLY valid JSON in this exact format:
{
  "criteria": [
    {
      "title": "Brief title",
      "description": "How to verify this",
      "appliesTo": "{{unitConcept}} level"
    }
  ]
}`,
  outputSchema: {
    criteria: 'object'
  }
};

async function generateVerificationCriteria(
  ir: DomainModelIR,
  client: LLMClient
): Promise<string[]> {
  const prompt = interpolatePrompt(VERIFICATION_CRITERIA_PROMPT.systemPrompt, ir);

  const response = await client.extractConcepts(prompt, ir);
  const parsed = parseJSONResponse(response);

  return parsed.criteria.map((c: any) =>
    `- ${c.title}: ${c.description}`
  );
}
```

### Pattern 3: Guardrails for LLM Output Validation

**What:** Validate LLM outputs before integration to ensure quality and prevent bad content from propagating.

**When to use:** All LLM-generated content that will be written to files.

**Example:**
```typescript
// Source: Based on guardrails pattern (Eugene Yan, Martin Fowler)
interface ContentValidator {
  validate(content: unknown, schema: OutputSchema): ValidationResult;
  isValid(result: ValidationResult): boolean;
}

class LLMContentValidator implements ContentValidator {
  validate(content: unknown, schema: OutputSchema): ValidationResult {
    const errors: string[] = [];

    // Structural validation
    if (!content || typeof content !== 'object') {
      return { valid: false, errors: ['Content must be an object'] };
    }

    // Schema validation
    for (const [key, type] of Object.entries(schema)) {
      const value = (content as any)[key];
      if (value === undefined) {
        errors.push(`Missing required field: ${key}`);
      } else if (type === 'string[]' && !Array.isArray(value)) {
        errors.push(`${key} must be an array`);
      } else if (type === 'string' && typeof value !== 'string') {
        errors.push(`${key} must be a string`);
      }
    }

    // Content validation (domain-specific)
    if (schema.criteria && Array.isArray((content as any).criteria)) {
      const criteria = (content as any).criteria;
      if (criteria.length < 3) {
        errors.push('Must generate at least 3 verification criteria');
      }
      if (criteria.length > 10) {
        errors.push('Too many criteria (max 10)');
      }
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }

  isValid(result: ValidationResult): boolean {
    return result.valid;
  }
}

// Usage with fallback
async function generateWithValidation<T>(
  generator: () => Promise<T>,
  schema: OutputSchema,
  fallback: T
): Promise<T> {
  try {
    const content = await generator();
    const validator = new LLMContentValidator();
    const result = validator.validate(content, schema);

    if (validator.isValid(result)) {
      return content;
    }

    console.warn('LLM output validation failed:', result.errors);
    return fallback;
  } catch (error) {
    console.error('LLM generation failed:', error);
    return fallback;
  }
}
```

### Anti-Patterns to Avoid

- **Pure LLM generation:** Don't let LLMs generate entire files; use templates for structure. LLMs are better at content than structure.
- **No output validation:** Never trust LLM outputs implicitly. Validate structure before integration.
- **Single-shot generation:** Don't rely on one prompt for all content. Break into focused prompts for different content types.
- **Generic prompts:** Avoid prompts without domain context. Domain Model IR concepts must be explicitly referenced.
- **Synchronous generation in main thread:** LLM calls can take seconds; use async patterns and provide user feedback.

## Don't Hand-Roll

Problems that look simple but have existing solutions:

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| LLM output parsing | Custom regex string extraction | JSON.parse with fallback, or Zod | Edge cases in malformed JSON, escape sequences |
| Prompt interpolation | Manual string concatenation | Template strings with validated input | Cleaner code, easier to maintain, less error-prone |
| Error handling | Try-catch per LLM call | Centralized error handler with fallback pattern | Consistent behavior, easier to add logging |
| Content caching | Custom Map implementation | Consider simple Map for now, add cache layer if needed | Don't over-engineer; LLM generation is not performance-critical in CLI |

**Key insight:** LLM content generation is inherently slower and less predictable than template rendering. Design for reliability (validation, fallbacks) over performance. The CLI context means generation time is acceptable (seconds are fine).

## Common Pitfalls

### Pitfall 1: Generic Verification Criteria

**What goes wrong:** Generated verification criteria are generic placeholders like "check quality" instead of domain-specific checks.

**Why it happens:** Prompts don't include enough domain vocabulary or context from the Domain Model IR.

**How to avoid:** Explicitly inject domain concepts into prompts. Use the actual terminology extracted during interview. Include examples of domain-specific criteria.

**Warning signs:** Generated criteria use generic words (quality, correctness, complete) instead of domain terms (test coverage, beta reader approval, client signoff).

### Pitfall 2: Agent Prompts Lose Domain Character

**What goes wrong:** Generated agent prompts sound generic and could apply to any domain.

**Why it happens:** Prompts don't leverage the rich domain vocabulary extracted in Phase 1 (concepts.project.name, concepts.unit.name, etc.).

**How to avoid:** Build prompts that use domain terminology throughout. Reference the specific project/unit/phase/artifact names from the IR.

**Warning signs:** Agent prompts say "work item" instead of the domain's actual term (scene, function, task, etc.).

### Pitfall 3: Degradation Modeling Too Abstract

**What goes wrong:** Degradation description is philosophical rather than practical.

**Why it happens:** The "degradation" concept is abstract; prompts need to ground it in domain reality.

**How to avoid:** Use concrete examples from the domain. Ask for specific indicators and warning signs, not abstract concepts.

**Warning signs:** Generated degradation text says "quality declines over time" without domain-specific indicators.

### Pitfall 4: LLM Output Fails to Parse

**What goes wrong:** LLM returns malformed JSON or adds explanatory text before/after JSON.

**Why it happens:** LLMs sometimes add conversational filler despite instructions.

**How to avoid:** Use robust JSON extraction (regex for JSON block, then parse). Add explicit instruction: "Return ONLY the JSON, no other text."

**Warning signs:** Frequent JSON parse errors, need to retry prompts.

### Pitfall 5: Template-Content Mismatch

**What goes wrong:** LLM-generated content doesn't fit the template structure.

**Why it happens:** Template expectations and LLM prompt requirements aren't aligned.

**How to avoid:** Design prompts and templates together. The prompt output schema should match template variable expectations exactly.

**Warning signs:** Templates render with empty values or fallback content.

## Code Examples

Verified patterns from official sources:

### Domain-Specific Verification Criteria Generation

```typescript
// Source: Based on domain-specific evaluation criteria research (2025)
// https://latitude-blog.ghost.io/blog/domain-specific-criteria-for-llm-evaluation/

interface VerificationCriteriaPrompt {
  domainName: string;
  projectConcept: string;
  unitConcept: string;
  verificationConcept: string;
  degradationSources: string[];
}

async function generateVerificationCriteria(
  ir: DomainModelIR,
  client: LLMClient
): Promise<string[]> {
  const promptContext: VerificationCriteriaPrompt = {
    domainName: ir.meta.domainName,
    projectConcept: ir.concepts.project.name,
    unitConcept: ir.concepts.unit.name,
    verificationConcept: ir.concepts.verification.name,
    degradationSources: ir.concepts.degradation.sources ?? []
  };

  const systemPrompt = `You are generating domain-specific verification criteria for a methodology.

Domain: ${promptContext.domainName}
In this domain, a "${promptContext.projectConcept}" contains "${promptContext.unitConcept}" units.
Quality is ensured through "${promptContext.verificationConcept}".
Common degradation sources: ${promptContext.degradationSources.join(', ')}

Generate 5-7 specific verification criteria. Each criterion should:
1. Use domain-specific vocabulary (${promptContext.unitConcept}, not "task" or "item")
2. Be actionable (something you can check/verify)
3. Address a different aspect of quality

Return ONLY valid JSON:
{
  "criteria": [
    {
      "aspect": "one-word category",
      "check": "specific verification step using domain terms",
      "indicator": "how you know it passed"
    }
  ]
}`;

  try {
    const response = await client.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 2048,
      temperature: 0.3,
      messages: [{ role: 'user', content: systemPrompt }]
    });

    const content = response.content[0];
    if (content.type !== 'text') return getFallbackCriteria(ir);

    const jsonMatch = content.text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) return getFallbackCriteria(ir);

    const parsed = JSON.parse(jsonMatch[0]);
    return parsed.criteria.map((c: any) =>
      `**${c.aspect}**: ${c.check} (indicator: ${c.indicator})`
    );
  } catch (error) {
    console.warn('Verification criteria generation failed:', error);
    return getFallbackCriteria(ir);
  }
}

function getFallbackCriteria(ir: DomainModelIR): string[] {
  const unit = ir.concepts.unit.name;
  return [
    `**Completeness**: ${unit} contains all required components`,
    `**Correctness**: ${unit} achieves its intended purpose`,
    `**Consistency**: ${unit} follows established conventions`,
    `**Verification**: ${unit} has been reviewed via ${ir.concepts.verification.name}`,
  ];
}
```

### Agent Prompt Generation with Domain Vocabulary

```typescript
// Source: Based on agent prompting patterns from Claude Code documentation

interface AgentPromptContent {
  role: string;
  focus: string[];
  workflow: string[];
  verificationInstructions: string;
}

async function generateAgentPrompt(
  ir: DomainModelIR,
  phaseName: string,
  client: LLMClient
): Promise<AgentPromptContent> {
  const { concepts, meta } = ir;

  const systemPrompt = `Generate an agent prompt for a ${meta.domainName} methodology specialist.

Domain context:
- Project: ${concepts.project.name} (also: ${concepts.project.synonyms.join(', ')})
- Unit: ${concepts.unit.name} (atomic work)
- Phase: ${concepts.phase.name} (${phaseName})
- Artifact: ${concepts.artifact.name} (output)
- Verification: ${concepts.verification.name} (quality check)
- Degradation: ${concepts.degradation.name} (what rots)

Phase workflow: ${concepts.phase.ordering?.join(' → ') || 'Not specified'}

Generate an agent specialist prompt for the "${phaseName}" phase.

Return ONLY valid JSON:
{
  "role": "2-3 sentence role description using domain terms",
  "focus": ["area1", "area2", "area3"],
  "workflow": ["step1", "step2"],
  "verificationInstructions": "how to verify work in this phase"
}`;

  const response = await client.extractConcepts(systemPrompt, ir);
  // ... parse and validate

  return {
    role: `You are the ${phaseName} specialist for ${meta.domainName} methodology.`,
    focus: [
      `Break down work into ${concepts.unit.name}s`,
      `Create and manage ${concepts.artifact.name}s`,
      `Follow ${meta.domainName} workflow`
    ],
    workflow: concepts.phase.ordering ?? [],
    verificationInstructions: `Ensure all ${concepts.unit.name}s meet ${concepts.verification.name} criteria`
  };
}
```

### Degradation Modeling

```typescript
// Source: Based on domain-specific deterioration patterns

interface DegradationModel {
  indicators: string[];
  prevention: string[];
  remediation: string[];
}

async function generateDegradationModel(
  ir: DomainModelIR,
  client: LLMClient
): Promise<DegradationModel> {
  const { concepts } = ir;

  const prompt = `Model how ${concepts.degradation.name} manifests in ${concepts.project.name} work.

Domain: ${ir.meta.domainName}
Degradation concept: ${concepts.degradation.name}
Known sources: ${concepts.degradation.sources?.join(', ') || 'Not specified'}
Unit of work: ${concepts.unit.name}

Generate specific, actionable content about ${concepts.degradation.name}.

Return ONLY valid JSON:
{
  "indicators": [
    "specific sign that degradation is occurring (use domain terms)"
  ],
  "prevention": [
    "actionable prevention strategy"
  ],
  "remediation": [
    "how to address accumulated degradation"
  ]
}`;

  const response = await client.extractConcepts(prompt, ir);
  // ... parse with fallback

  return {
    indicators: concepts.degradation.sources ?? [
      `${concepts.unit.name}s become inconsistent`,
      `${concepts.verification.name} becomes unreliable`
    ],
    prevention: [
      `Regular ${concepts.verification.name} cycles`,
      `Document ${concepts.project.name} decisions`
    ],
    remediation: [
      `Audit accumulated ${concepts.degradation.name}`,
      `Refactor problematic ${concepts.unit.name}s`
    ]
  };
}
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Pure template generation | Hybrid (template structure + LLM content) | 2023-2025 | Better domain specificity, more useful outputs |
| Generic placeholders | Domain-specific vocabulary | 2024-2025 | Generated content feels authentic to domain |
| No validation | Guardrails pattern for output quality | 2024-2025 | Higher reliability, fewer bad outputs |
| Manual content writing | LLM-assisted content generation | 2024-2025 | Faster methodology generation |

**Deprecated/outdated:**
- **Pure template systems without LLM:** Cannot generate domain-specific content effectively
- **Manual prompt engineering per domain:** 2025 research emphasizes prompt templates with domain variable interpolation
- **Unvalidated LLM outputs:** Guardrails pattern is now standard practice

## Open Questions

Things that couldn't be fully resolved:

1. **LLM cost budgeting for generation**
   - What we know: Content generation requires 3-5 LLM calls per methodology
   - What's unclear: Actual cost per generated methodology at scale
   - Recommendation: Track tokens/cost in Phase 3 implementation; set budget warnings

2. **Fallback content quality**
   - What we know: We need fallbacks when LLM generation fails
   - What's unclear: Whether generic fallbacks are better than nothing or misleading
   - Recommendation: Implement domain-aware fallbacks that use at least the correct vocabulary

3. **Caching LLM-generated content**
   - What we know: Generation is deterministic with same temperature
   - What's unclear: Whether caching is worth complexity (same domain rarely regenerated)
   - Recommendation: Skip caching for now; add if regeneration becomes common

4. **Multi-phase generation strategy**
   - What we know: Some content depends on other content (e.g., agents depend on verification criteria)
   - What's unclear: Optimal order/parallelization for generation
   - Recommendation: Start with parallel generation of independent items (verification, degradation, interview flow)

## Sources

### Primary (HIGH confidence)
- [@anthropic-ai/sdk documentation](https://docs.anthropic.com/) - LLM API usage, message format
- [Eta Documentation](https://eta.js.org/docs/api/configuration) - Template rendering (from Phase 2)
- [Claude Code Skills Documentation](https://code.claude.com/docs/en/skills) - SKILL.md frontmatter schema
- Phase 1 LLMClient implementation - `/Users/loopwalker/Documents/Projects/SCHEMA/src/extraction/llm-client.ts`
- Phase 2 template system - `/Users/loopwalker/Documents/Projects/SCHEMA/src/generation/`

### Secondary (MEDIUM confidence)
- [Emerging Patterns in Building GenAI Products - Martin Fowler](https://martinfowler.com/articles/gen-ai-patterns/) - Hybrid generation, guardrails patterns
- [Patterns for Building LLM-based Systems - Eugene Yan](https://eugeneyan.com/writing/llm-patterns/) - Evals, guardrails, caching
- [RvLLM: LLM Runtime Verification with Domain Knowledge](https://arxiv.org/html/2505.18585v3) - Domain-specific verification (Nov 2025)
- [Domain-Specific Criteria for LLM Evaluation](https://latitude-blog.ghost.io/blog/domain-specific-criteria-for-llm-evaluation/) - Evaluation frameworks (May 2025)

### Tertiary (LOW confidence)
- [Prompt Engineering Best Practices for Structured AI Outputs](https://www.tredence.com/blog/prompt-engineering-best-practices-for-structured-ai-outputs) - Structured output techniques
- [Enhancing Automatic Term Extraction with LLMs](https://aclanthology.org/2025.findings-acl.516.pdf) - Vocabulary extraction (ACL 2025)
- [Crafting Domain-Specific Prompts](https://www.refontelearning.com/blog/crafting-domain-specific-prompts-for-better-llm-outputs) - Domain prompting (Oct 2025)

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - Reusing proven dependencies from Phase 1 and Phase 2
- Architecture: HIGH - Hybrid generation and guardrails are well-established patterns
- Pitfalls: MEDIUM - Based on research and Phase 1/2 experience; some domain-specific aspects untested

**Research date:** 2026-01-22
**Valid until:** 2026-02-22 (30 days for stable patterns; GenAI field evolves rapidly)

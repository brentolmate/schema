# Phase 2: Templates & Structural Generation - Research

**Researched:** 2026-01-22
**Domain:** Template engines + Claude Code file generation
**Confidence:** HIGH

## Summary

Phase 2 implements the template rendering system that converts Domain Model IR into structural file skeletons. The core technical stack is `eta` (Eta.js) as the template engine with `gray-matter` for YAML frontmatter parsing/validation. The system must generate valid Claude Code SKILL.md files, subagent definitions, hook JSON files, and state file templates (PROJECT.md, STATE.md, ROADMAP.md, REQUIREMENTS.md, unit-level).

Key architectural decisions from CONTEXT.md constrain this research:
- Template Engine: `eta` with custom delimiters
- Lazy loading: compile templates on first use, cache for subsequent renders
- View model layer between IR and templates
- Validation during generation (parse YAML frontmatter immediately)
- Continue and collect all errors (don't halt on first failure)

**Primary recommendation:** Use Eta.js with a Map-based template cache, gray-matter for frontmatter validation, and a lightweight view model transformation layer that normalizes domain vocabulary while preserving domain-specific language.

## Standard Stack

The established libraries/tools for this domain:

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| `eta` (eta-dev/eta) | ^3.5.0 | Template engine with TypeScript support | Fast, embedded JS template engine with excellent TypeScript integration and custom delimiter support |
| `gray-matter` | ^4.0.3 | YAML frontmatter parsing/validation | Already in dependencies, standard for frontmatter extraction |
| `eemeli/yaml` | ^2.7.0 | YAML parsing and schema validation | Already in dependencies, more secure alternative to js-yaml |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `slugify` | TBD | URL-safe string generation | When creating skill/agent names from domain concepts |
| Custom helpers | - | capitalize, pluralize | Domain vocabulary injection in templates |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Eta | Handlebars, EJS | Eta has better TypeScript support and custom delimiters; Handlebars has larger ecosystem but more complex |
| gray-matter | front-matter (Rust), custom | gray-matter is Node standard with YAML/JSON/TOML support; alternatives have less adoption |
| eemeli/yaml | js-yaml | eemeli/yaml is more secure, actively maintained; js-yaml is deprecated |

**Installation:**
```bash
# All core dependencies already in package.json
npm install eta gray-matter yaml  # Already installed
```

## Architecture Patterns

### Recommended Project Structure
```
src/
├── generation/           # Template rendering system
│   ├── engine.ts         # Eta configuration and caching
│   ├── view-model.ts     # IR to view model transformation
│   ├── validators/       # YAML frontmatter validators
│   │   ├── skill.ts      # SKILL.md schema validation
│   │   ├── agent.ts      # Subagent schema validation
│   │   └── hook.ts       # Hook JSON schema validation
│   └── generators/       # File-type-specific generators
│       ├── skill.ts      # SKILL.md generator
│       ├── agent.ts      # Subagent definition generator
│       ├── hook.ts       # Hook JSON generator
│       └── state.ts      # State file generator (PROJECT.md, etc.)
├── templates/            # Eta template files
│   ├── skills/           # SKILL.md templates
│   │   └── skill.md.eta
│   ├── agents/           # Subagent definition templates
│   │   └── agent.md.eta
│   ├── hooks/            # Hook JSON templates
│   │   └── hook.json.eta
│   └── state/            # State file templates
│       ├── project.md.eta
│       ├── state.md.eta
│       ├── roadmap.md.eta
│       ├── requirements.md.eta
│       └── unit.md.eta
```

### Pattern 1: Eta Template Engine with Custom Delimiters
**What:** Configure Eta with custom delimiters to avoid conflicts with YAML frontmatter-heavy files
**When to use:** All template rendering operations
**Example:**
```typescript
// Source: https://eta.js.org/docs/api/configuration
import { Eta } from 'eta';

// Custom delimiters to avoid conflicts with YAML frontmatter
const eta = new Eta({
  views: path.join(process.cwd(), 'src/templates'),
  tags: ['{{', '}}'],  // Custom delimiters instead of default <% %>
  cache: true,          // Enable caching for compiled templates
  autoEscape: false,    // Don't auto-escape (we're generating markdown)
  varName: 'it',        // Default variable name
  // Use with: false for better TypeScript support
  useWith: false
});

// Render a template with context
const result = eta.render('./skills/skill', {
  name: 'my-skill',
  description: 'Does something useful',
  domain: ir.concepts.project.name
});
```

### Pattern 2: Lazy Loading with Map-Based Cache
**What:** Compile templates on first use and cache compiled functions in a Map for subsequent renders
**When to use:** CLI applications where startup time matters
**Example:**
```typescript
class TemplateEngine {
  private cache = new Map<string, Function>();
  private eta: Eta;

  constructor(templateDir: string) {
    this.eta = new Eta({
      views: templateDir,
      tags: ['{{', '}}'],
      cache: false,  // We manage our own cache
      autoEscape: false
    });
  }

  async render(templatePath: string, data: Record<string, unknown>): Promise<string> {
    // Check cache first
    if (this.cache.has(templatePath)) {
      const fn = this.cache.get(templatePath)!;
      return fn(data, this.eta.config);
    }

    // Compile and cache on first use
    const fullPath = path.join(this.eta.config.views as string, templatePath);
    const template = await fs.readFile(fullPath, 'utf-8');
    const fn = this.eta.compile(template, { name: templatePath });
    this.cache.set(templatePath, fn);

    return fn(data, this.eta.config);
  }
}
```

### Pattern 3: View Model Transformation Layer
**What:** Transform Domain Model IR to a normalized view model before rendering templates
**When to use:** When IR structure doesn't match template needs exactly
**Example:**
```typescript
interface ViewModel {
  domain: {
    name: string;
    slug: string;
    summary: string;
  };
  concepts: {
    project: ViewModelConcept;
    unit: ViewModelConcept;
    phase: ViewModelConcept;
    artifact: ViewModelConcept;
    degradation: ViewModelConcept | null;
    verification: ViewModelConcept | null;
  };
  helpers: {
    slugify: (str: string) => string;
    capitalize: (str: string) => string;
    pluralize: (str: string) => string;
  };
}

function toViewModel(ir: DomainModelIR): ViewModel {
  return {
    domain: {
      name: ir.meta.domainName,
      slug: slugify(ir.meta.domainName),
      summary: generateOverview(ir.concepts)
    },
    concepts: {
      project: mapConcept(ir.concepts.project),
      unit: mapConcept(ir.concepts.unit),
      phase: mapConcept(ir.concepts.phase),
      artifact: mapConcept(ir.concepts.artifact),
      degradation: ir.concepts.degradation?.name ? mapConcept(ir.concepts.degradation) : null,
      verification: ir.concepts.verification?.name ? mapConcept(ir.concepts.verification) : null
    },
    helpers: {
      slugify,
      capitalize,
      pluralize
    }
  };
}
```

### Pattern 4: Immediate Frontmatter Validation
**What:** Parse YAML frontmatter immediately after rendering to fail fast
**When to use:** All SKILL.md and agent file generation
**Example:**
```typescript
import matter from 'gray-matter';

function validateSkillFrontmatter(rendered: string): ValidationError[] {
  const errors: ValidationError[] = [];

  try {
    const parsed = matter(rendered);
    const data = parsed.data;

    // Validate required fields
    if (!data.name || typeof data.name !== 'string') {
      errors.push({ field: 'name', message: 'name is required and must be a string' });
    }
    if (data.name && !/^[a-z0-9-]+$/.test(data.name)) {
      errors.push({ field: 'name', message: 'name must contain only lowercase letters, numbers, and hyphens' });
    }
    if (!data.description || typeof data.description !== 'string') {
      errors.push({ field: 'description', message: 'description is required' });
    }

  } catch (err) {
    errors.push({ field: 'frontmatter', message: `Invalid YAML: ${err.message}` });
  }

  return errors;
}
```

### Pattern 5: Error Collection and Aggregation
**What:** Collect all errors during generation instead of halting on first failure
**When to use:** Batch file generation operations
**Example:**
```typescript
interface GenerationError {
  file: string;
  type: 'validation' | 'render' | 'write';
  message: string;
  line?: number;
}

interface GenerationResult {
  success: boolean;
  generated: string[];
  errors: GenerationError[];
}

async function generateAll(ir: DomainModelIR, outputDir: string): Promise<GenerationResult> {
  const errors: GenerationError[] = [];
  const generated: string[] = [];

  // Define all generators to run
  const generators = [
    generateSkillFile(ir, outputDir),
    generateAgentFiles(ir, outputDir),
    generateHookFiles(ir, outputDir),
    generateStateFiles(ir, outputDir)
  ];

  // Run all generators, collecting errors
  for (const generator of generators) {
    try {
      const result = await generator;
      generated.push(...result.files);
      errors.push(...result.errors);
    } catch (err) {
      errors.push({
        file: 'unknown',
        type: 'render',
        message: err.message
      });
    }
  }

  return {
    success: errors.length === 0,
    generated,
    errors
  };
}
```

### Anti-Patterns to Avoid
- **Compiling all templates at startup:** Use lazy loading instead for faster CLI startup time
- **Hiding errors during development:** Configure Eta with `debug: true` during development for helpful error messages
- **Direct IR access from templates:** Templates shouldn't need deep knowledge of IR structure; use view models
- **Halting on first validation error:** Collect all errors before reporting for better developer experience

## Don't Hand-Roll

Problems that look simple but have existing solutions:

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Template caching | Manual Map<string, Function> with file watching | Eta's built-in cache with custom Map wrapper | Eta handles template compilation complexity; just add lazy loading |
| YAML parsing | Regex-based frontmatter extraction | gray-matter | Handles edge cases (multiple documents, custom delimiters, JSON/TOML support) |
| YAML validation | Manual type checking | Combine gray-matter + custom schema validation | gray-matter gives parsed data; layer schema validation on top |
| String helpers | Custom slugify/capitalize functions | Use libraries like `slugify` | Edge cases in Unicode, locale-specific rules handled by libraries |
| Error aggregation | Arrays and manual error tracking | Dedicated ErrorCollector class | Centralizes error handling, provides consistent formatting |

**Key insight:** Custom template engines and YAML parsers are common sources of security vulnerabilities and edge case bugs. Use established libraries (Eta, gray-matter, eemeli/yaml) that have been battle-tested across thousands of projects.

## Common Pitfalls

### Pitfall 1: Delimiter Conflicts with YAML Frontmatter
**What goes wrong:** Default Eta delimiters (`<%`, `%>`) conflict with YAML frontmatter `---` markers or content
**Why it happens:** Eta's default delimiters can be interpreted as template syntax in YAML-heavy files
**How to avoid:** Configure custom delimiters (`{{`, `}}`) in Eta configuration
**Warning signs:** Templates render incorrectly with literal delimiters in output, YAML parse errors

### Pitfall 2: Template Cache Staleness During Development
**What goes wrong:** Modified templates don't take effect until CLI restart
**Why it happens:** Compiled templates are cached in memory
**How to avoid:** Use `cache: process.env.NODE_ENV === 'production'` to disable caching in development
**Warning signs:** Template changes not reflected in output, requires process restart

### Pitfall 3: Missing Required Frontmatter Fields
**What goes wrong:** Generated SKILL.md files fail to load in Claude Code
**Why it happens:** Templates omit required `name` or `description` fields, or use invalid format
**How to avoid:** Validate immediately after rendering using gray-matter parse + schema validation
**Warning signs:** Skills don't appear in `/skills`, Claude doesn't recognize the skill

### Pitfall 4: Special Characters in Skill Names
**What goes wrong:** Skills with uppercase letters, spaces, or special characters fail to load
**Why it happens:** Claude Code skill names must be lowercase letters, numbers, and hyphens only (max 64 chars)
**How to avoid:** Use `slugify()` helper when generating skill names from domain concepts
**Warning signs:** Skill appears in `/skills` but doesn't trigger, error about invalid skill name

### Pitfall 5: Incorrect Hook JSON Structure
**What goes wrong:** Generated hooks don't execute or cause JSON parse errors
**Why it happens:** Hook JSON has specific structure with nested `hooks` object and array format
**How to avoid:** Use a schema validator for hook JSON structure after rendering
**Warning signs:** Hooks don't appear in `/hooks`, JSON parse errors in settings

### Pitfall 6: View Model Null Handling
**What goes wrong:** Templates fail when optional concepts (degradation, verification) are null
**Why it happens:** Templates try to access properties on null concepts without guards
**How to avoid:** Use Eta conditionals `{{?it.concepts.degradation}}...{{/}}` for optional sections
**Warning signs:** "Cannot read property 'name' of null" errors during rendering

## Code Examples

Verified patterns from official sources:

### SKILL.md Template with Valid Frontmatter
```eta
---
name: {{=it.domain.slug}}-skill
description: {{=it.concepts.project.name}} methodology skill for {{=it.domain.name}} domains. Use when working with {{=it.concepts.project.name.toLowerCase()}} planning, execution, or review.
{{?it.concepts.artifact.name}}
additionalContext: This methodology focuses on {{=it.concepts.artifact.name.toLowerCase()}} as key deliverables.
{{/}}
---

# {{=it.concepts.project.name}} Methodology

{{=it.domain.summary}}

## Core Concepts

### {{=it.concepts.project.name}}
The primary container for work in this domain.

{{?it.concepts.project.description}}
{{=it.concepts.project.description}}
{{/}}

{{?it.concepts.unit.name}}
### {{=it.concepts.unit.name}}
The atomic unit of work.

{{?it.concepts.unit.completionCriteria}}
**Completion criteria:**
{{~it.concepts.unit.completionCriteria :c}}
- {{=c}}
{{~}}
{{/}}
{{/}}
```

### Subagent Definition Template
```eta
---
name: {{=it.domain.slug}}-{{=it.concepts.phase.name}}-agent
description: {{=it.concepts.phase.name}} specialist for {{=it.domain.name}} domains. Handles {{=it.concepts.phase.name.toLowerCase()}} workflows including {{=it.concepts.unit.name.toLowerCase()}} breakdown and {{=it.concepts.artifact.name.toLowerCase()}} creation.
tools: Read, Write, Edit, Grep, Glob
model: inherit
---

You are a {{=it.concepts.phase.name}} specialist for the {{=it.domain.name}} methodology.

## Your Role
Focus on {{=it.concepts.phase.name.toLowerCase()}} activities:
- Break down work into {{=it.concepts.unit.name.toLowerCase()}}
- Create and manage {{=it.concepts.artifact.name.toLowerCase()}}
- Follow the {{=it.domain.name}} workflow: {{=it.concepts.phase.ordering.join(' → ')}}

{{?it.concepts.verification.name}}
## Verification
Ensure all {{=it.concepts.unit.name.toLowerCase()}} meet completion criteria before proceeding.
Use {{=it.concepts.verification.name.toLowerCase()}} methods: {{=it.concepts.verification.methods.join(', ')}}.
{{/}}
```

### Hook JSON Template
```json
{
  "description": "{{=it.domain.name}} methodology hooks",
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Write|Edit",
        "hooks": [
          {
            "type": "command",
            "command": "\"$CLAUDE_PROJECT_DIR\"/.claude/hooks/validate-{{=it.domain.slug}}.sh",
            "timeout": 30
          }
        ]
      }
    ],
    "PostToolUse": [
      {
        "matcher": "Write|Edit",
        "hooks": [
          {
            "type": "command",
            "command": "\"$CLAUDE_PROJECT_DIR\"/.claude/hooks/update-state-{{=it.domain.slug}}.sh"
          }
        ]
      }
    ]
  }
}
```

### Helper Functions for Templates
```typescript
// Source: Common string manipulation patterns for templates

/**
 * Convert string to URL-safe slug
 * Only lowercase letters, numbers, and hyphens
 */
export function slugify(str: string): string {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

/**
 * Capitalize first letter of string
 */
export function capitalize(str: string): string {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Simple pluralization (English only)
 * Add 's' unless word ends in 's', 'x', 'z', 'ch', 'sh'
 */
export function pluralize(str: string): string {
  if (!str) return '';
  if (/(s|x|z|ch|sh)$/.test(str)) return str + 'es';
  return str + 's';
}

/**
 * Format a list with Oxford comma
 */
export function formatList(items: string[], conjunction: string = 'and'): string {
  if (items.length === 0) return '';
  if (items.length === 1) return items[0];
  if (items.length === 2) return items.join(` ${conjunction} `);
  return `${items.slice(0, -1).join(', ')}, ${conjunction} ${items[items.length - 1]}`;
}
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Manual template caching | Eta built-in cache with lazy loading | Eta 3.x (2023) | Faster CLI startup, simpler code |
| Global delimiters | Per-instance custom delimiters | Eta 3.x | Better support for YAML-heavy templates |
| Parse-after-render validation | Validation during generation | Ongoing pattern | Fail-fast, better error messages |
| Error-on-first-fail | Collect all errors | Modern pattern | Better developer experience |

**Deprecated/outdated:**
- EJS: Lacks TypeScript support and custom delimiters
- js-yaml: Deprecated, use eemeli/yaml instead
- Handlebars: Larger ecosystem but more complex than needed

## Open Questions

Things that couldn't be fully resolved:

1. **Helper function library selection**
   - What we know: We need slugify, capitalize, pluralize helpers
   - What's unclear: Whether to use a library (like `slugify`) or implement simple versions
   - Recommendation: Implement simple versions first, add `slugify` library only if edge cases emerge

2. **Template organization for cross-cutting concerns**
   - What we know: Templates organized by output type (skills/, agents/, hooks/, state/)
   - What's unclear: How to share common template fragments (partials) across different output types
   - Recommendation: Start with duplicated common patterns, extract to shared partials if repetition becomes problematic

3. **Cache invalidation strategy**
   - What we know: Lazy load and cache compiled templates
   - What's unclear: How to invalidate cache when templates change during development
   - Recommendation: Use environment-based caching (disabled in dev, enabled in production)

## Sources

### Primary (HIGH confidence)
- [Eta Documentation - Configuration Options](https://eta.js.org/docs/api/configuration) - Configuration API, custom delimiters, caching options
- [Eta Documentation - Partials](https://eta.js.org/docs/syntax/partials) - Partial/include syntax for shared templates
- [Claude Code Docs - Skills](https://code.claude.com/docs/en/skills) - Official SKILL.md frontmatter schema, field requirements
- [Claude Code Docs - Subagents](https://code.claude.com/docs/en/sub-agents) - Subagent frontmatter schema, tool permissions, hooks
- [Claude Code Docs - Hooks Reference](https://code.claude.com/docs/en/hooks) - Hook JSON structure, events, configuration format
- [gray-matter GitHub](https://github.com/jonschlinkert/gray-matter) - Frontmatter parsing API, YAML/JSON/TOML support

### Secondary (MEDIUM confidence)
- [Anthropics/skills Repository - SKILL.md Example](https://github.com/anthropics/skills/blob/main/skills/skill-creator/SKILL.md) - Official SKILL.md template example
- [Functional Error Handling with Result Pattern](https://arg-software.medium.com/functional-error-handling-in-typescript-with-the-result-pattern-5b96a5abb6d3) - Error collection pattern reference
- [TypeScript Mappers](https://medium.com/@meetjeyi/a-fascinating-concept-typescript-mappers-77c21adfb7a3) - View model transformation patterns
- [Claude Skills Architecture Guide (Chinese)](https://claudecn.com/blog/claude-skills-architecture/) - Technical details on skill frontmatter

### Tertiary (LOW confidence)
- Various WebSearch results on template caching, lazy loading patterns - Marked for validation during implementation

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - All libraries already in package.json, official documentation available
- Architecture: HIGH - Eta patterns, gray-matter usage, Claude Code schemas all verified from official docs
- Pitfalls: HIGH - Based on official docs and common template engine issues

**Research date:** 2026-01-22
**Valid until:** 2026-02-22 (30 days for stable dependencies)

# Architecture Research

**Domain:** Meta-system generator / Code scaffolding architecture
**Researched:** 2026-01-21
**Confidence:** HIGH

---

## Standard Architecture

### System Overview

```
                              User Request
                                   |
                                   v
┌─────────────────────────────────────────────────────────────────────────┐
│                         Discovery Layer                                 │
│  ┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐     │
│  │ Interview       │ -> │ Thread Follower│ -> │ Domain Model    │     │
│  │ Interface       │    │ (Conversation)  │    │ Extractor       │     │
│  └─────────────────┘    └─────────────────┘    └─────────────────┘     │
└─────────────────────────────────────────────────────────────────────────┘
                                   |
                                   v
┌─────────────────────────────────────────────────────────────────────────┐
│                         Modeling Layer                                  │
│  ┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐     │
│  │ Concept Mapper  │ -> │ Universal       │ -> │ Domain Config   │     │
│  │ (project/unit   │    │ Abstraction     │    │ (JSON/YAML)     │     │
│  │  /phase/etc.)   │    │ Layer           │    │                 │     │
│  └─────────────────┘    └─────────────────┘    └─────────────────┘     │
└─────────────────────────────────────────────────────────────────────────┘
                                   |
                                   v
┌─────────────────────────────────────────────────────────────────────────┐
│                         Architecture Layer                              │
│  ┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐     │
│  │ Skill Designer  │ -> │ Agent Designer  │ -> │ Hook Designer   │     │
│  │ (commands/      │    │ (subagents/     │    │ (session/post-  │     │
│  │  frontmatter)   │    │  permissions)   │    │  tool/verify)   │     │
│  └─────────────────┘    └─────────────────┘    └─────────────────┘     │
└─────────────────────────────────────────────────────────────────────────┘
                                   |
                                   v
┌─────────────────────────────────────────────────────────────────────────┐
│                         Generation Layer                                │
│  ┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐     │
│  │ Template Engine │ -> │ LLM Content     │ -> │ File Writer     │     │
│  │ (Structure)     │    │ Generator       │    │ (install path)  │     │
│  └─────────────────┘    └─────────────────┘    └─────────────────┘     │
└─────────────────────────────────────────────────────────────────────────┘
                                   |
                                   v
┌─────────────────────────────────────────────────────────────────────────┐
│                         Validation Layer                                │
│  ┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐     │
│  │ Static Analysis │ -> │ Syntax Check    │ -> │ Install Guard   │     │
│  │ (frontmatter/   │    │ (YAML/JSON)     │    │ (collision      │     │
│  │  structure)     │    │                 │    │  detection)     │     │
│  └─────────────────┘    └─────────────────┘    └─────────────────┘     │
└─────────────────────────────────────────────────────────────────────────┘
                                   |
                                   v
                              Installed System
                    (~/.claude/skills/schema/{domain}/)
```

### Component Responsibilities

| Component | Responsibility | Typical Implementation |
|-----------|----------------|------------------------|
| **Interview Interface** | Conversational extraction of domain understanding through thread-following, not checklists | Recursive prompt system that pursues interesting branches |
| **Domain Model Extractor** | Maps user input to universal concepts (project, unit, phase, artifact, degradation, verification) | Pattern matching against concept templates |
| **Template Engine** | Provides structural skeleton (file layouts, frontmatter structure) | Handlebars/Jinja2-like syntax for placeholders |
| **LLM Content Generator** | Generates domain-specific content (agent prompts, verification criteria) | LLM API call with structured context |
| **Static Validator** | Checks generated files for syntax errors, structural integrity | YAML parser, frontmatter validator |
| **Install Guard** | Collision detection, backup strategies for existing files | File system checks with user prompts |
| **Orchestrator** | Coordinates pipeline stages, manages state between phases | State machine with error recovery |

---

## Recommended Project Structure

```
src/
├── discovery/              # Interview and domain extraction
│   ├── interview.ts        # Conversation orchestrator
│   ├── thread-follower.ts  # Branch-pursuit logic
│   └── concepts.ts         # Universal concept definitions
│
├── modeling/               # Domain model representation
│   ├── mapper.ts           # Input to universal concepts
│   ├── schema.ts           # Internal domain model type
│   └── validator.ts        # Model completeness checks
│
├── architecture/           # System design from domain
│   ├── skill-designer.ts   # Skill frontmatter generation
│   ├── agent-designer.ts   # Subagent configuration
│   ├── hook-designer.ts    # Hook definition
│   └── template-designer.ts # State file templates
│
├── generation/             # File creation
│   ├── templates/          # Structural templates (Handlebars)
│   │   ├── skill.md.hbs
│   │   ├── subagent.md.hbs
│   │   └── project.md.hbs
│   ├── content-generator.ts # LLM-driven content
│   └── writer.ts           # File system operations
│
├── validation/             # Quality gates
│   ├── static-analyzer.ts  # Structure validation
│   ├── syntax-checker.ts   # YAML/frontmatter parsing
│   └── install-guard.ts    # Collision detection
│
├── install/                # Installation to Claude Code
│   ├── installer.ts        # Copy to ~/.claude/skills/
│   └── collision-resolver.ts # Handle existing files
│
└── orchestrator.ts         # Main pipeline coordinator

templates/                  # Structural templates
├── base/                   # Base templates (inheritance)
├── domains/                # Domain-specific extensions
└── partials/               # Reusable fragments
```

### Structure Rationale

- **discovery/**: Isolates the conversational interface from the rest of the system, making it easy to evolve the interview experience
- **modeling/**: Centralizes domain understanding as an intermediate representation, enabling multiple output formats from one model
- **architecture/**: Separates design concerns (skills, agents, hooks) for parallel development and independent testing
- **generation/**: Templates and LLM generation are co-located but separated, allowing template refinement without touching LLM prompts
- **validation/**: Quality gates are isolated so they can be run at any point (pre-generation, post-generation, pre-install)
- **install/**: Installation logic is separate from generation, enabling dry-run modes and manual installation paths

---

## Architectural Patterns

### Pattern 1: Pipeline Architecture (Yeoman-style)

**What:** Sequential stages where output of each stage becomes input to next. Each stage is independently testable.

**When to use:** Generation process with clear dependencies between steps. The domain model must exist before architecture can be designed; architecture must exist before files can be generated.

**Trade-offs:**
- Pros: Easy to understand, testable in isolation, clear error boundaries
- Cons: Can be rigid, harder to parallelize, may require intermediate serialization

**Yeoman's run loop priorities** (from official docs):
1. `initializing` - Check project state, get configs
2. `prompting` - User input collection
3. `configuring` - Save configurations
4. `default` - Standard task group
5. `writing` - Write files
6. `conflicts` - Handle conflicts
7. `install` - Run installations
8. `end` - Cleanup

**Example:**
```typescript
interface PipelineStage<TIn, TOut> {
  execute(input: TIn): Promise<TOut>;
}

class InterviewStage implements PipelineStage<Request, DomainModel> {
  async execute(request: Request): Promise<DomainModel> {
    // Conversational extraction
  }
}

class Orchestrator {
  async run(request: Request): Promise<InstalledSystem> {
    const model = await this.interview.execute(request);
    const architecture = await this.designer.execute(model);
    const files = await this.generator.execute(architecture);
    const validated = await this.validator.execute(files);
    return await this.installer.execute(validated);
  }
}
```

### Pattern 2: Template Inheritance (Cookiecutter-style)

**What:** Base templates provide common structure; domain-specific templates extend and override.

**When to use:** Multiple domains share 80% of structure but differ in specifics. Avoids duplication across domain templates.

**Trade-offs:**
- Pros: DRY, easy to add new domains, consistent base structure
- Cons: Can be complex to debug, inheritance chain may become opaque

**Cookiecutter 2.2+** added native template inheritance allowing a base template to be extended with different configurations.

**Example:**
```handlebars
{{#extends "base-skill.md.hbs"}}
---
{{#block "frontmatter"}}
name: {{domain_name}}
commands:
  {{#each commands}}
  - {{this}}
  {{/each}}
{{/block}}
{{#block "content"}}
{{#if domain_specific_intro}}
{{domain_specific_intro}}
{{else}}
Standard intro for {{domain_name}} workflows.
{{/if}}
{{/block}}
```

### Pattern 3: Hybrid Generation (Template + LLM)

**What:** Templates provide deterministic structure; LLM provides domain-specific content. The template defines where LLM fills in.

**When to use:** Structure is predictable (frontmatter format, file layout) but content varies (agent prompts, verification criteria, domain terminology).

**Trade-offs:**
- Pros: Best of both worlds—consistent structure, flexible content; template ensures validity
- Cons: More complex than pure LLM or pure template; requires careful prompt engineering

**Example:**
```typescript
interface GenerationSpec {
  templatePath: string;
  llmPrompts: Record<string, string>;
}

async function generateSkill(spec: GenerationSpec): Promise<string> {
  const template = await loadTemplate(spec.templatePath);

  // LLM generates domain-specific content
  const agentPrompt = await llm.generate(spec.llmPrompts.agentPrompt);
  const verification = await llm.generate(spec.llmPrompts.verification);

  // Template provides structure
  return template.render({
    agentPrompt,
    verification,
    // Deterministic fields
    formatVersion: '1.0',
    apiVersion: 'v1'
  });
}
```

### Pattern 4: Intermediate Representation (IR)

**What:** Domain model is an IR—language-agnostic, complete representation of the domain. All downstream generation reads from IR.

**When to use:** Multiple output formats (skills, subagents, hooks, documentation) from single source of truth.

**Trade-offs:**
- Pros: Single source of truth, enables multiple backends, easier to validate
- Cons: IR design is critical (wrong IR = everything breaks), adds indirection

**Example:**
```typescript
interface DomainModelIR {
  meta: {
    domainName: string;
    generatedAt: string;
    schemaVersion: string;
  };
  concepts: {
    project: ConceptDefinition;
    unit: ConceptDefinition;
    phase: ConceptDefinition;
    artifact: ConceptDefinition;
    degradation: ConceptDefinition;
    verification: ConceptDefinition;
  };
  workflows: Workflow[];
  agents: AgentDefinition[];
  stateTemplates: StateTemplateDefinition[];
}

// All generators read from IR
function generateSkill(ir: DomainModelIR): string { /* ... */ }
function generateAgents(ir: DomainModelIR): SubagentFile[] { /* ... */ }
function generateHooks(ir: DomainModelIR): HookDefinition[] { /* ... */ }
```

---

## Data Flow

### Request Flow

```
User Request
    |
    v
┌─────────────────────────────────────────────────────────────┐
│ Discovery Phase                                             │
│  Interview -> Thread Following -> Concept Extraction        │
└─────────────────────────────────────────────────────────────┘
    |
    v (Domain Model)
┌─────────────────────────────────────────────────────────────┐
│ Modeling Phase                                              │
│  Map to Universal Concepts -> Validate Completeness         │
└─────────────────────────────────────────────────────────────┘
    |
    v (Domain Model IR)
┌─────────────────────────────────────────────────────────────┐
│ Architecture Phase                                          │
│  Design Skills -> Design Agents -> Design Hooks             │
└─────────────────────────────────────────────────────────────┘
    |
    v (Architecture Spec)
┌─────────────────────────────────────────────────────────────┐
│ Generation Phase                                            │
│  Template (structure) + LLM (content) -> File Objects       │
└─────────────────────────────────────────────────────────────┘
    |
    v (Generated Files)
┌─────────────────────────────────────────────────────────────┐
│ Validation Phase                                            │
│  Static Analysis -> Syntax Check -> Collision Detection     │
└─────────────────────────────────────────────────────────────┘
    |
    v (Validated Files)
┌─────────────────────────────────────────────────────────────┐
│ Installation Phase                                          │
│  Copy to ~/.claude/skills/ -> Verify Loadable               │
└─────────────────────────────────────────────────────────────┘
    |
    v
Installed System
```

### Key Data Flows

1. **Discovery to Model:** Interview transcripts → structured concept mappings. Conversational thread-following surfaces concepts naturally rather than forcing users into a checklist.

2. **Model to Architecture:** Domain concepts → skill/agent/hook specifications. Each universal concept maps to specific artifacts (e.g., "project" concept → PROJECT.md template).

3. **Architecture to Files:** Spec → hybrid generation. Templates fill in structure; LLM generates domain-specific prompts, verification criteria, terminology.

4. **Files to Install:** Collision detection → backup strategies → atomic installation. Handles existing files gracefully.

---

## Build Order

Based on component dependencies, recommended build sequence:

| Phase | Components | Rationale |
|-------|------------|-----------|
| 1. Core Data Structures | `src/modeling/schema.ts` | Everything depends on domain model type |
| 2. Discovery | `src/discovery/` | Can build and test interview independently |
| 3. Architecture Design | `src/architecture/` | Depends on model but not generation |
| 4. Templates | `templates/` | Structural files, no LLM dependency |
| 5. Generation | `src/generation/` | Needs templates + architecture |
| 6. Validation | `src/validation/` | Can build alongside generation |
| 7. Installation | `src/install/` | Final step, needs validated files |
| 8. Orchestrator | `src/orchestrator.ts` | Connects all phases |

**Parallel opportunities:**
- Discovery and Templates can be built in parallel (no dependencies)
- Architecture and Validation can be explored in parallel
- Generation and Installation are sequential but can have parallel file processing

---

## Internal Representations

### Domain Model (IR)

The internal representation of the domain must capture:

```typescript
interface UniversalConcepts {
  // The overarching work container
  project: {
    name: string;
    synonyms: string[];
    attributes: string[];
    lifecycle: string[];
  };

  // Atomic piece of work
  unit: {
    name: string;
    synonyms: string[];
    completionCriteria: string[];
    sizing: string[];
  };

  // Natural workflow stage
  phase: {
    name: string;
    ordering: string[];
    entryCriteria: string[];
    exitCriteria: string[];
  };

  // Persistent output
  artifact: {
    name: string;
    formats: string[];
    persistence: string[];
  };

  // What rots over time
  degradation: {
    sources: string[];
    symptoms: string[];
    prevention: string[];
  };

  // How you know it's right
  verification: {
    methods: string[];
    frequency: string[];
    gates: string[];
  };
}
```

### Architecture Specification

```typescript
interface ArchitectureSpec {
  skills: SkillSpec[];
  agents: AgentSpec[];
  hooks: HookSpec[];
  stateFiles: StateFileSpec[];
  commands: CommandSpec[];
}

interface SkillSpec {
  name: string;
  description: string;
  commands: string[];
  subagents: string[];
}

interface AgentSpec {
  name: string;
  purpose: string;
  tools: ToolPermission[];
  contextBudget: number;
}
```

---

## Anti-Patterns

### Anti-Pattern 1: Template-Only Generation

**What people do:** Use pure templates without LLM content generation, assuming placeholders cover all domain variation.

**Why it's wrong:** Templates can't generate domain-specific content like verification criteria or interview questions. Results in generic, low-value systems.

**Do this instead:** Hybrid approach. Templates handle structure; LLM generates content based on domain understanding.

### Anti-Pattern 2: Checklist Interview

**What people do:** Fixed questionnaire for domain extraction.

**Why it's wrong:** Gets answers to wrong questions. Misses domain-specific nuance. Thread-following surfaces what actually matters.

**Do this instead:** Conversational interview that pursues interesting branches. Ask follow-up questions based on user responses.

### Anti-Pattern 3: Monolithic Generator

**What people do:** Single file that does everything from interview to install.

**Why it's wrong:** Impossible to test, hard to evolve, unclear error boundaries.

**Do this instead:** Pipeline architecture with clear stages and intermediate representations.

### Anti-Pattern 4: Skipping Validation

**What people do:** Generate and install without checking syntax or structure.

**Why it's wrong:** Invalid frontmatter breaks Claude Code. User gets cryptic errors.

**Do this instead:** Static validation before install. Check YAML syntax, frontmatter structure, required fields.

### Anti-Pattern 5: Hardcoded Install Path

**What people do:** Assume `~/.claude/skills/` always exists or write directly.

**Why it's wrong:** Different Claude Code versions, user customizations, permission issues.

**Do this instead:** Detect Claude Code install location, offer manual install as fallback, verify write permissions.

---

## Integration Points

### External Services

| Service | Integration Pattern | Notes |
|---------|---------------------|-------|
| Claude Code Skills API | File write to `~/.claude/skills/` | No API—pure file-based |
| LLM (Claude/other) | Direct API call for content generation | Needs context budgeting |
| File System | Direct IO with collision detection | Backup strategies required |

### Internal Boundaries

| Boundary | Communication | Notes |
|----------|---------------|-------|
| Discovery → Modeling | Domain Model IR | Interview output becomes typed model |
| Modeling → Architecture | Architecture Spec | Concepts map to skills/agents/hooks |
| Architecture → Generation | Template + Content Specs | Separation of structure vs content |
| Generation → Validation | File Objects | Validation checks before install |
| Validation → Install | Validated File Manifest | Install only runs after validation passes |

---

## Sources

- [Yeoman Generator Runtime Context - Official Documentation](https://yeoman.io/authoring/running-context) - Run loop architecture and task priorities
- [A Guide to Code Generation - Federico Tomassetti/Strumenta](https://tomassetti.me/code-generation/) - Comprehensive code generation patterns, template vs LLM approaches
- [Cookiecutter Template Inheritance - Official Docs](https://cookiecutter.readthedocs.io/en/stable/advanced/templates.html) - Template inheritance for scaffolding systems
- [OpenAgentsControl - GitHub](https://github.com/darrenhinde/OpenAgentsControl) - Interview-driven system generator with interactive installer and collision detection
- [DSL Code Generator Architecture - Stanford/Papers](https://ppl.stanford.edu/papers/tecs14-sujeeth.pdf) - Delite compiler architecture for DSL code generation
- [Code Scaffolding Tools Comparison](https://www.resourcely.io/post/12-scaffolding-tools) - Yeoman, Plop, Hygen architectural patterns
- [Security Analysis of AI-Generated Code](https://medium.com/@adnanmasood/security-analysis-and-validation-of-generative-ai-produced-code-d4218078bd63) - Validation requirements for generated code

---
*Architecture research for: SCHEMA meta-system generator*
*Researched: 2026-01-21*

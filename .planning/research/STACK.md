# Technology Stack

**Project:** SCHEMA - Meta-system for generating domain-specific methodology implementations
**Researched:** 2025-01-21
**Mode:** Ecosystem Survey

## Stack Overview

SCHEMA is a meta-system that builds systems. The recommended stack prioritizes:

1. **Offline capability** - No required network calls for core functionality
2. **Native Claude Code format generation** - Valid YAML frontmatter, JSON hooks, markdown skills
3. **Template-based generation** - String substitution over AST complexity
4. **CLI-first** - Interactive conversational interviews with LLM-driven content generation

**Recommended stack:** Node.js + TypeScript + Eta templates + Inquirer prompts + YAML handling with eemeli/yaml

---

## Core Technologies

### Runtime & Language

| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| **Node.js** | 20+ LTS | Runtime | Required for Claude Code plugins, native fs/promises API |
| **TypeScript** | 5.8+ | Type safety | Template literal types, strict mode, no `any` without justification |

**Confidence:** HIGH - Verified via [Node.js v25.4.0 Documentation](https://nodejs.org/api/fs.html) and [Effective TypeScript 2025](https://blog.dennisokeeffe.com/blog/2025-03-16-effective-typescript-principles-in-2025)

**Rationale:**
- Node.js 20+ LTS is the minimum supported version for modern `fs/promises` API
- TypeScript 5.8+ supports modern template literal types for compile-time template validation
- Both have zero network dependency for installation (via npm or bundled)

---

## File Generation

### Template Engine

| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| **Eta** | 3.x | Template rendering | Fastest 2025 option, EJS-like syntax, async support, embedded-friendly |

**Confidence:** MEDIUM - [Performance benchmark](https://javascript.plainenglish.io/the-battle-of-express-js-templating-engines-which-is-the-fastest-1623a6140e56) shows Eta faster than EJS and Handlebars

**Rationale:**
- **Speed:** Benchmarks show Eta is faster than EJS and Handlebars for code generation
- **Syntax:** EJS-like `{{= variable }}` is simple and widely understood
- **Async:** Supports async template rendering for LLM-driven content
- **Embedded:** Can be bundled without external runtime dependencies
- **Lightweight:** Smaller bundle than Nunjucks while being feature-complete for our needs

**Alternatives considered:**
- **EJS:** Simpler but slower; widely used but performance lags with complex logic
- **Handlebars:** Good performance but "logic-less" approach limits template flexibility
- **Nunjucks:** Most powerful but overkill; designed for web pages not code generation

### YAML Frontmatter Handling

| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| **eemeli/yaml** | 2.x+ | YAML parse/stringify | Modern, secure, better API than js-yaml |

**Confidence:** MEDIUM - [GitHub: eemeli/yaml](https://github.com/eemeli/yaml) is actively maintained

**Rationale:**
- **Security:** Better handling of insecure deserialization risks
- **API:** Comprehensive parse/stringify with customizable options
- **Standards:** Compliant with YAML 1.2 spec
- **TypeScript:** First-class TypeScript support

---

## Claude Code Integration

### Understanding Claude Code Plugin Formats

SCHEMA must generate valid Claude Code artifacts. Based on [official documentation](https://code.claude.com/docs/en/skills):

#### Skills (SKILL.md)

```yaml
---
name: skill-name
description: What this skill does and when to use it
argument-hint: [optional-argument]
disable-model-invocation: false
user-invocable: true
allowed-tools: Read, Write
context: fork
agent: Explore
---

# Markdown content with $ARGUMENTS substitution
```

**Frontmatter fields:**
- `name`: Lowercase, letters/numbers/hyphens, max 64 chars
- `description`: Used for skill discovery and auto-invocation
- `disable-model-invocation`: Set `true` for manual-only skills like `/deploy`
- `user-invocable`: Set `false` for background knowledge
- `allowed-tools`: Restrict tool access when skill is active
- `context`: Set to `fork` for isolated subagent execution
- `agent`: Which subagent type to use (Explore, Plan, general-purpose)

#### Subagents

Subagents are markdown files in `.claude/agents/*.md` with frontmatter defining behavior. No specific schema documented in public docs as of 2025-01.

#### Hooks

Based on [hooks reference](https://code.claude.com/docs/en/hooks):

```json
{
  "hooks": {
    "EventName": [
      {
        "matcher": "ToolPattern",
        "hooks": [
          {
            "type": "command",
            "command": "your-command-here",
            "timeout": 30
          }
        ]
      }
    ]
  }
}
```

**Hook types:**
- `command`: Execute bash script
- `prompt`: Use LLM for context-aware decisions (Stop/SubagentStop only)

**Events:** PreToolUse, PostToolUse, PermissionRequest, UserPromptSubmit, Stop, SubagentStop, Setup, SessionStart, SessionEnd

#### Plugin Structure

```
my-plugin/
├── package.json
├── plugin.json           # Plugin metadata
├── skills/
│   └── my-skill/
│       └── SKILL.md
├── agents/
│   └── my-agent.md
└── hooks/
    └── hooks.json        # Plugin hooks
```

**Installation target:** `~/.claude/skills/schema/{domain}/`

**Confidence:** HIGH - Verified via [Extend Claude with skills](https://code.claude.com/docs/en/skills) and [Hooks reference](https://code.claude.com/docs/en/hooks)

---

## CLI & Interactive Prompts

### CLI Framework

| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| **Commander** | 12.x | Command parsing | Lightweight, zero dependencies, TypeScript-native |

**Confidence:** MEDIUM - [CLI framework comparison](https://www.oreateai.com/blog/indepth-comparison-of-cli-frameworks-technical-features-and-application-scenarios-of-yargs-commander-and-oclif/24440ae03bfbae6c4916d403a728f6da)

**Rationale:**
- **Simplicity:** Intuitive API for command/subcommand structure
- **TypeScript:** First-class TS support with built-in types
- **Size:** Zero sub-dependencies, minimal bundle impact
- **Fit:** SCHEMA needs nested commands (`/schema init`, `/schema generate domain`) - Commander handles this cleanly

**Alternatives considered:**
- **Yargs:** More featureful but heavier; complex validation not needed
- **Oclif:** Designed for multi-command plugins; overkill for single-purpose tool

### Interactive Prompts

| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| **Inquirer** | 9.x+ | Interactive CLI prompts | Mature ecosystem, TypeScript support, rich question types |

**Confidence:** HIGH - [Inquirer.js GitHub](https://github.com/SBoudrias/Inquirer.js) is actively maintained (2M+ weekly downloads)

**Rationale:**
- **Ecosystem:** Large plugin ecosystem for specialized prompts
- **TypeScript:** `@inquirer/type` package provides TS types
- **Question types:** Input, confirm, list, checkbox, editor - all needed for domain interviews
- **Async:** Promise-based API fits modern Node.js patterns

---

## File System Operations

### Path & Directory Handling

| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| **Node.js fs/promises** | Built-in (Node 20+) | File operations | Native, no dependencies, promise-based |
| **Node.js path** | Built-in | Path utilities | Platform-independent, handles edge cases |

**Confidence:** HIGH - [Node.js fs docs](https://nodejs.org/api/fs.html)

**Best practices from 2025 research:**
1. Always use `path.join()` or `path.resolve()` with `process.cwd()` for path construction
2. Use `fs.promises` for async operations (no callback hell)
3. For CLI tools, `process.cwd()` gives the current working directory
4. Use `fs.mkdir(path, { recursive: true })` for directory creation
5. Always use absolute paths for Claude Code skill installation

**Example:**
```typescript
import { promises as fs } from 'fs';
import path from 'path';

const skillsDir = path.resolve(process.cwd(), '.claude/skills', domain);
await fs.mkdir(skillsDir, { recursive: true });
```

---

## What We're NOT Using

| Category | Not Using | Why |
|----------|-----------|-----|
| **Template Engine** | Handlebars | "Logic-less" approach limits template flexibility for code generation |
| **Template Engine** | Nunjucks | Designed for web pages; overkill with unnecessary features |
| **Template Engine** | Pug | Indentation-based syntax is error-prone for generated code |
| **YAML** | js-yaml | Older library; eemeli/yaml has better security and TypeScript support |
| **CLI Framework** | Oclif | Designed for multi-command CLIs; adds unnecessary complexity |
| **CLI Framework** | Yargs | Heavier dependency; validation features not needed for this use case |
| **CLI Framework** | Vorpal | Built on Inquirer, but adds abstraction layer without benefit |
| **AST Generation** | TypeScript Compiler API | Overkill; templates are sufficient for generating known formats |
| **Network** | Any API calls | Must work offline; LLM calls optional but not required |

---

## Installation

```bash
# Initialize TypeScript project
npm init -y
npm install -D typescript@^5.8 @types/node@^20 tsx

# Core dependencies
npm install \
  commander@^12 \
  inquirer@^9 \
  yaml@^2 \
  eta@^3

# Dev tooling
npm install -D \
  @types/inquirer \
  prettier \
  oxlint
```

**Package rationale:**
- `tsx`: Faster TypeScript execution for development (no build step)
- `prettier`: Code formatting for consistent output
- `oxlint`: Faster linter for 2025 (10-100x faster than ESLint)

---

## Project Structure

```
schema/
├── src/
│   ├── cli.ts              # Commander-based CLI entry point
│   ├── prompts/
│   │   └── interview.ts    # Inquirer-based domain interview
│   ├── generators/
│   │   ├── skill.ts        # Generate SKILL.md with YAML frontmatter
│   │   ├── agent.ts        # Generate subagent definitions
│   │   └── hooks.ts        # Generate hooks.json
│   ├── templates/
│   │   ├── skill.eta       # Eta templates for each artifact
│   │   ├── agent.eta
│   │   └── hooks.eta
│   └── utils/
│       ├── fs.ts           # File system utilities
│       └── yaml.ts         # YAML frontmatter handling
├── package.json
└── tsconfig.json
```

---

## Confidence Levels

| Area | Confidence | Reason |
|------|------------|--------|
| Claude Code formats | HIGH | Verified against [official docs](https://code.claude.com/docs/en/skills) |
| Node.js fs/promises | HIGH | Official [Node.js documentation](https://nodejs.org/api/fs.html) |
| Template engine (Eta) | MEDIUM | Based on [benchmark comparison](https://javascript.plainenglish.io/the-battle-of-express-js-templating-engines-which-is-the-fastest-1623a6140e56) |
| YAML library (eemeli/yaml) | MEDIUM | GitHub and community usage; official docs not explicitly recommending |
| CLI framework (Commander) | MEDIUM | [Comparative analysis](https://www.oreateai.com/blog/indepth-comparison-of-cli-frameworks-technical-features-and-application-scenarios-of-yargs-commander-and-oclif/24440ae03bfbae6c4916d403a728f6da) |
| Inquirer prompts | HIGH | [Mature library](https://github.com/SBoudrias/Inquirer.js) with 2M+ weekly downloads |
| TypeScript patterns | HIGH | Verified against [Effective TypeScript 2025](https://blog.dennisokeeffe.com/blog/2025-03-16-effective-typescript-principles-in-2025) |

---

## Sources

- [Claude Code Skills Documentation](https://code.claude.com/docs/en/skills) - HIGH confidence, official
- [Claude Code Hooks Documentation](https://code.claude.com/docs/en/hooks) - HIGH confidence, official
- [Model Context Protocol Build Server](https://modelcontextprotocol.io/docs/develop/build-server) - HIGH confidence, official
- [Node.js File System Documentation](https://nodejs.org/api/fs.html) - HIGH confidence, official
- [Effective TypeScript Principles 2025](https://blog.dennisokeeffe.com/blog/2025-03-16-effective-typescript-principles-in-2025) - HIGH confidence, recent
- [Template Engine Performance Comparison](https://javascript.plainenglish.io/the-battle-of-express-js-templating-engines-which-is-the-fastest-1623a6140e56) - MEDIUM confidence, benchmark
- [Top Template Engines 2025](https://beyondthestack.hashnode.dev/top-10-template-engines) - MEDIUM confidence, industry survey
- [Inquirer.js GitHub](https://github.com/SBoudrias/Inquirer.js) - HIGH confidence, active project
- [CLI Framework Comparison](https://www.oreateai.com/blog/indepth-comparison-of-cli-frameworks-technical-features-and-application-scenarios-of-yargs-commander-and-oclif/24440ae03bfbae6c4916d403a728f6da) - MEDIUM confidence, analysis
- [eemeli/yaml GitHub](https://github.com/eemeli/yaml) - MEDIUM confidence, active project

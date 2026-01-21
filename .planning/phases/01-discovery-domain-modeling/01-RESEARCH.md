# Phase 1: Discovery & Domain Modeling - Research

**Researched:** 2026-01-21
**Domain:** Conversational AI interview system, knowledge extraction, domain modeling
**Confidence:** HIGH

## Summary

Phase 1 requires building a conversational interview system that extracts universal concepts (project, unit, phase, artifact, degradation, verification) from domain experts through thread-following dialogue rather than structured checklists. The system must maintain conversation state, detect contradictions, support revisions ("go back"), and produce a human-readable intermediate representation (IR) that feeds into Phase 2.

Research confirms that proactive conversational AI with clarification questions and information elicitation is a well-established pattern in 2025. Knowledge extraction through open-ended questioning ("Tell me about...", "Walk me through...") consistently surfaces richer domain understanding than checklist approaches. The recommended stack combines Inquirer.js for CLI interaction with an LLM-backed conversation orchestrator for thread-following logic.

**Primary recommendation:** Build a hybrid interview system using Inquirer.js prompts for structured input combined with LLM-driven thread-following for concept extraction. Use gray-matter for parsing/writing YAML frontmatter files. Store IR as Markdown with embedded YAML frontmatter—human-readable first, parseable second.

## Standard Stack

The established libraries/tools for this domain:

### Core

| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| **@inquirer/prompts** | 9.x+ | Interactive CLI prompts | Mature ecosystem, TypeScript support, rich question types (input, confirm, list, checkbox). 2M+ weekly downloads, actively maintained |
| **gray-matter** | 4.x+ | YAML frontmatter parsing | Standard library for parsing frontmatter from strings/files. Supports YAML, JSON, TOML. Used by most static site generators |
| **eemeli/yaml** | 2.x+ | YAML validation | Modern, secure YAML parser with TypeScript support. Better than js-yaml for security |
| **commander** | 12.x+ | CLI command parsing | Lightweight, zero dependencies, TypeScript-native |

### Supporting

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| **chalk** | 5.x+ | Terminal styling | For visual formatting of summaries and progress indicators |
| **ora** | 8.x+ | Loading spinners | For async LLM calls during interview |
| **fs/promises** | Built-in (Node 20+) | File operations | Native async file operations with `recursive: true` |

### LLM Integration

| Component | Purpose | Recommendation |
|-----------|---------|----------------|
| **LLM API** | Thread-following logic, concept extraction | Use Anthropic Claude API (native to Claude Code environment) or allow user-provided API endpoint |
| **System Prompt** | Interview orchestration | Structured prompt with concept templates and contradiction detection instructions |

### Alternatives Considered

| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Inquirer.js | Prompts, Enquirer | Prompts is newer with cleaner API; Enquirer is more featureful but heavier |
| gray-matter | front-matter (Rust), grray-matter-es | Rust is faster but adds native dependency; ES variant is newer but less proven |
| YAML+Markdown | Pure JSON, TOML | JSON less human-readable; TOML less familiar to Claude Code users |

**Installation:**
```bash
npm install \
  @inquirer/prompts@^9 \
  commander@^12 \
  gray-matter@^4 \
  yaml@^2 \
  chalk@^5 \
  ora@^8
```

## Architecture Patterns

### Recommended Project Structure
```
src/
├── cli.ts              # Commander-based CLI entry point
├── interview/          # Conversational interview system
│   ├── orchestrator.ts # Main interview loop
│   ├── thread-follower.ts # Branch-pursuit logic
│   ├── state-manager.ts    # Conversation state tracking
│   ├── contradiction-detector.ts # Inconsistency detection
│   └── prompts.ts          # Inquirer prompt definitions
├── extraction/         # Concept extraction from conversation
│   ├── concept-mapper.ts   # Map responses to universal concepts
│   ├── llm-client.ts       # LLM API wrapper
│   └── templates.ts        # System prompts for extraction
├── modeling/            # Domain model representation
│   ├── schema.ts           # DomainModelIR type definition
│   ├── validator.ts        # Completeness checks
│   └── serializer.ts       # IR to Markdown conversion
└── utils/
    ├── fs.ts               # File system utilities
    └── display.ts          # Terminal formatting for summaries
```

### Pattern 1: Conversation Loop with State Machine

**What:** A state machine that manages interview progress, tracks extracted concepts, and allows branching/recovery.

**When to use:** Multi-turn conversations with potential revisions, contradictions, and thread-following.

**Example:**
```typescript
// Source: Based on multi-turn conversation patterns from 2025 research
interface ConversationState {
  phase: 'opening' | 'exploring' | 'probing' | 'confirming' | 'complete';
  extractedConcepts: Partial<DomainModelIR>;
  history: Message[];
  contradictions: Contradiction[];
  activeThread?: string;
}

async function interviewLoop(state: ConversationState): Promise<DomainModelIR> {
  while (state.phase !== 'complete') {
    const action = await determineNextAction(state);
    state = await executeAction(action, state);

    // Check for contradictions after each turn
    const newContradictions = detectContradictions(state);
    if (newContradictions.length > 0) {
      state = await resolveContradictions(newContradictions, state);
    }
  }
  return finalizeModel(state.extractedConcepts);
}
```

### Pattern 2: Thread-Following with LLM

**What:** Use LLM to analyze user responses and determine follow-up questions based on interesting branches rather than fixed questionnaire.

**When to use:** Domain discovery where experts' language reveals concepts indirectly.

**Example:**
```typescript
// Source: Based on proactive conversational AI research (ACM 2025)
interface ThreadAnalysis {
  interestingBranches: string[];
  suggestedFollowups: string[];
  conceptsFound: ConceptHint[];
}

async function analyzeResponse(
  response: string,
  conversationContext: Message[]
): Promise<ThreadAnalysis> {
  const prompt = `
Analyze this domain expert's response. Identify:
1. Interesting concepts mentioned (project, unit, phase, artifact, degradation, verification)
2. Contradictions with previous statements
3. Branches worth pursuing further

Previous context: ${JSON.stringify(conversationContext)}
Expert response: "${response}"

Return JSON with analysis.
`;

  return await llmClient.analyze(prompt);
}
```

### Pattern 3: Human-Readable IR with YAML Frontmatter

**What:** Store domain model as Markdown with YAML frontmatter—prose description for humans, structured data for machines.

**When to use:** Intermediate representations that must be both human-readable and parseable.

**Example:**
```markdown
---
# Source: gray-matter library documentation
schema: "schema-domain-model/v1"
domain: "novel-writing"
generatedAt: "2026-01-21T10:30:00Z"

concepts:
  project:
    name: "novel"
    synonyms: ["book", "manuscript", "story"]
  unit:
    name: "scene"
    synonyms: ["beat", "sequence"]
    completionCriteria:
      - "Has clear beginning/middle/end"
      - "Advances plot or character"
---

# Novel Writing Domain Model

This domain organizes novel-writing around projects called **novels**...
```

### Anti-Patterns to Avoid

- **Fixed questionnaire approach:** Prevents thread-following; misses domain-specific nuance. Use LLM-driven conversation instead.
- **Pure JSON IR:** Not human-readable; difficult for users to verify. Use Markdown+YAML frontmatter.
- **No contradiction detection:** Allows inconsistent models to proceed. Track statements and flag conflicts immediately.
- **Synchronous LLM calls in render loop:** Blocks UI, feels unresponsive. Show loading indicators, use async properly.

## Don't Hand-Roll

Problems that look simple but have existing solutions:

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| CLI prompts | Custom readline handling | @inquirer/prompts | Input validation, multiline support, history, async handling |
| Frontmatter parsing | Regex, manual parsing | gray-matter | Handles edge cases, multiple formats (YAML/JSON/TOML) |
| YAML validation | Manual schema checks | eemeli/yaml | Security, proper error messages, spec compliance |
| Terminal colors | ANSI escape codes | chalk | Cross-platform, nesting support, auto-detection of color support |
| Loading spinners | Custom animations | ora | Standard patterns, non-blocking, graceful degradation |
| File path handling | String concatenation | Node.js path module | Cross-platform, handles edge cases (., .., ~) |

**Key insight:** CLI interaction libraries have solved years of edge cases (Windows vs Unix paths, terminal color support, stdin buffering). Build interview logic, not infrastructure.

## Common Pitfalls

### Pitfall 1: Checklist-Like Conversations

**What goes wrong:** System asks predetermined questions regardless of user responses. Misses domain nuance, feels robotic.

**Why it happens:** Easier to implement fixed question flow; developer controls interview structure.

**How to avoid:** Use LLM to generate follow-up questions based on user input. Implement "thread pursuit" that branches based on interesting concepts mentioned.

**Warning signs:** Interview questions never reference previous responses; user mentions something interesting and system ignores it.

### Pitfall 2: Contradictions Go Undetected

**What goes wrong:** User says "we call it a chapter" then later "we don't use chapters, we use scenes". Model becomes inconsistent.

**Why it happens:** Not tracking conversation history; not comparing new statements against extracted concepts.

**How to avoid:** Store all statements with concept mappings. Run LLM-based contradiction check after each significant extraction. Flag immediately: "Earlier you said X, now you're saying Y—help me understand."

**Warning signs:** Confirmation stage shows conflicting information; user has to manually find and fix inconsistencies.

### Pitfall 3: No Revision Capability

**What goes wrong:** User says "Wait, go back—that's not what I meant" and system can't handle it.

**Why it happens:** Treating interview as linear; not storing state history.

**How to avoid:** Maintain conversation history. Allow "go back to topic X" or "undo last statement" commands. Update IR incrementally.

**Warning signs:** Users restart interview entirely to make corrections; frustration with single mistake requiring full redo.

### Pitfall 4: IR Not Human-Readable

**What goes wrong:** Generated domain model is technical JSON; users can't verify if it captured their intent.

**Why it happens:** Prioritizing parseability over readability; not considering user as IR consumer.

**How to avoid:** Use Markdown with embedded YAML frontmatter. Prose first, structure second. Show natural language summary alongside structured mapping.

**Warning signs:** Users ask "what does this mean?" when viewing IR; hesitation to confirm model.

### Pitfall 5: Premature Concept Extraction

**What goes wrong:** System extracts concepts before understanding domain context; mappings are generic or wrong.

**Why it happens:** Eager extraction on first keyword match; not allowing enough exploration.

**How to avoid:** Start with open-ended "Tell me about how you work..." Use mixed extraction: direct questions for unclear concepts, inference when language is suggestive. Confirm mappings at end, not during.

**Warning signs:** Extracted concepts don't match domain terminology; user rejects model at confirmation stage.

## Code Examples

Verified patterns from official sources:

### Basic Inquirer Prompts with TypeScript
```typescript
// Source: @inquirer/prompts documentation (2025)
import { input, confirm } from '@inquirer/prompts';

const domainName = await input({
  message: 'What domain are we modeling?',
  default: 'my-domain',
  validate: (input) => input.length > 0 || 'Domain name is required'
});

const shouldContinue = await confirm({
  message: 'Continue with interview?',
  default: true
});
```

### Gray-Matter Frontmatter Parsing
```typescript
// Source: gray-matter npm documentation
import matter from 'gray-matter';

// Parse existing file
const fileContent = await fs.readFile('model.md', 'utf-8');
const { data, content } = matter(fileContent);

// data = { domain: 'novel-writing', concepts: {...} }
// content = "# Novel Writing Domain Model\n..."

// Create new file with frontmatter
const newFile = matter.stringify(
  '# Novel Writing Domain Model\nThis domain...',
  { domain: 'novel-writing', concepts: {...} }
);
await fs.writeFile('model.md', newFile);
```

### Conversation State Management
```typescript
// Source: Multi-turn conversation state patterns (2025 research)
interface ConversationMessage {
  role: 'system' | 'assistant' | 'user';
  content: string;
  timestamp: Date;
  conceptsExtracted?: string[];
}

interface InterviewState {
  messages: ConversationMessage[];
  extractedModel: Partial<DomainModelIR>;
  currentPhase: 'opening' | 'exploration' | 'confirmation';
  pendingThreads: string[];
}

function addMessage(state: InterviewState, message: ConversationMessage): InterviewState {
  return {
    ...state,
    messages: [...state.messages, message],
    // Check for contradictions
    contradictions: detectContradictions([...state.messages, message])
  };
}
```

### Contradiction Detection
```typescript
// Source: Inconsistent dialogue responses research (arXiv 2024)
interface Contradiction {
  type: 'direct' | 'implicit' | 'terminology';
  earlierStatement: string;
  newerStatement: string;
  concept?: string;
}

async function detectContradictions(
  messages: ConversationMessage[]
): Promise<Contradiction[]> {
  const systemPrompt = `
Compare these statements from a domain expert interview.
Identify contradictions where:
- Direct: Earlier says X, now says not-X
- Implicit: Earlier implies X, now implies not-X
- Terminology: Earlier defined term as X, now uses differently

Messages: ${JSON.stringify(messages, null, 2)}

Return array of contradictions with explanation.
`;

  // Call LLM to analyze
  const result = await llmClient.analyze(systemPrompt);
  return result.contradictions || [];
}
```

### IR Persistence
```typescript
// Source: gray-matter + Node.js fs/promises patterns
import { promises as fs } from 'fs';
import path from 'path';
import matter from 'gray-matter';

async function saveDomainModel(
  model: DomainModelIR,
  outputDir: string
): Promise<string> {
  // Ensure directory exists
  await fs.mkdir(outputDir, { recursive: true });

  // Construct file path
  const filename = `${model.meta.domainName}-model.md`;
  const filepath = path.join(outputDir, filename);

  // Serialize: frontmatter + prose
  const frontmatter = {
    schema: 'schema-domain-model/v1',
    domain: model.meta.domainName,
    generatedAt: new Date().toISOString(),
    concepts: model.concepts
  };

  const prose = generateProseSummary(model);

  const fileContent = matter.stringify(prose, frontmatter);
  await fs.writeFile(filepath, fileContent, 'utf-8');

  return filepath;
}
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Fixed questionnaire | Thread-following conversation | 2023-2025 | Richer domain understanding, better user experience |
| Pure JSON IR | Human-readable Markdown+YAML | 2024-2025 | Users can verify models; easier to edit |
| Manual contradiction checking | LLM-based inconsistency detection | 2024-2025 | Catches conflicts interviewers miss |
| Linear interviews | Conversational repair ("go back") | 2024-2025 | Users can correct without restart |
| Single-source prompts | Proactive clarification questions | 2025 (ACM survey) | Ambiguity resolved earlier |

**Deprecated/outdated:**
- **Checklist-driven knowledge elicitation:** Research confirms open-ended "tell me about" questions surface richer domain models than structured checklists
- **Pure template generation:** Without LLM-driven content, templates produce generic, domain-agnostic output
- **Manual conversation state:** 2025 research emphasizes state machine + LLM pattern for multi-turn coherence

## Open Questions

Things that couldn't be fully resolved:

1. **Running summary frequency**
   - What we know: Research shows periodic summaries improve multi-turn coherence
   - What's unclear: Optimal frequency (every N turns? every concept extracted? token threshold?)
   - Recommendation: Start with "show summary after each domain area covered", make configurable

2. **LLM cost budgeting for interviews**
   - What we know: LLM calls needed for thread analysis, contradiction detection, concept extraction
   - What's unclear: Actual token usage for typical domain interview (no benchmarks found)
   - Recommendation: Implement token tracking; set configurable budget; warn when approaching limit

3. **Thread-pursuit depth limits**
   - What we know: Deep pursuit can derail interview from core concepts
   - What's unclear: How to balance interesting branches vs. coverage requirements
   - Recommendation: Track "essential concepts covered" metric; limit pursuit until essentials met

4. **IR versioning for future migrations**
   - What we know: v1 IR must support future evolution
   - What's unclear: Specific migration patterns for schema changes
   - Recommendation: Include schema version in frontmatter; design for additive changes

## Sources

### Primary (HIGH confidence)
- [@inquirer/prompts GitHub](https://github.com/SBoudrias/Inquirer.js) - Official prompt library documentation
- [gray-matter npm](https://www.npmjs.com/package/gray-matter) - Frontmatter parsing library
- [eemeli/yaml GitHub](https://github.com/eemeli/yaml) - YAML parser with security focus
- [Node.js fs/promises](https://nodejs.org/api/fs.html) - Native async file operations

### Secondary (MEDIUM confidence)
- [Proactive Conversational AI: A Comprehensive Survey (ACM 2025)](https://dl.acm.org/doi/full/10.1145/3715097) - Clarification question patterns
- [Multi-Turn Conversation State Management (Uplatz 2025)](https://uplatz.com/blog/multi-turn-conversation-state-management-and-memory-architectures-an-analytical-report/) - State machine patterns
- [Generating domain models from natural language using AI (2024)](https://pure.tue.nl/ws/portalfiles/portal/348033491/s10270-024-01176-y.pdf) - Concept extraction approaches
- [Contradiction Detection: A Comprehensive Guide for 2025](https://www.shadecoder.com/topics/contradiction-detection-a-comprehensive-guide-for-2025) - Inconsistency detection
- [Inconsistent dialogue responses and how to recover (arXiv 2024)](https://arxiv.org/html/2401.10353v1) - Recovery strategies

### Tertiary (LOW confidence)
- [Structuring interviews with experts during knowledge elicitation](https://www.researchgate.net/profile/John-Ford-33/publication/270960104_Structuring_interviews_with_experts_during_knowledge_elicitation/links/6316538461e4553b956a2e4b) - Interview techniques
- [Modelling Incremental Self-Repair Processing in Dialogue](https://core.ac.uk/download/pdf/77039076.pdf) - Conversational repair mechanisms
- [Elicitation Techniques for Interviewing (Sage)](https://methods.sagepub.com/book/edvol/handbook-of-interview-research/chpt/elicitation-techniques-interviewing) - Knowledge elicitation methods

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - Official documentation available, widely adopted libraries
- Architecture: HIGH - Multi-turn conversation patterns well-established in 2025 research
- Pitfalls: MEDIUM - Based on general dialogue system research; domain-specific interview patterns less documented

**Research date:** 2026-01-21
**Valid until:** 30 days (stable domain; conversational AI patterns evolving but foundational patterns stable)

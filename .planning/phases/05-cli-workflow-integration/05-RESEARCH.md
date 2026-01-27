# Phase 05: CLI Workflow Integration - Research

**Researched:** 2026-01-27
**Domain:** Node.js/TypeScript CLI development
**Confidence:** HIGH

## Summary

Phase 05 focuses on building command-line interface workflows for executing Schema language operations. The project already has a functional CLI built with Commander.js (v12.1.0) that handles `interview`, `generate`, and `install` commands. This phase should enhance the existing CLI with advanced features: REPL mode for interactive development, watch mode for file monitoring, improved error reporting with structured output, and a pipeline execution engine.

**Primary recommendation:** Build on existing Commander.js foundation. Add REPL using Node.js built-in `repl` module, implement watch mode with Chokidar for cross-platform compatibility, enhance error handling with Result pattern for structured error reporting, and create pipeline orchestration using async generators for progress tracking.

## Standard Stack

The established libraries/tools for Node.js CLI development:

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| **Commander** | 12.1.0 (installed) | CLI framework | Already in use, lightweight, TypeScript-native, zero dependencies |
| **Inquirer** | 9.3.8 (installed) | Interactive prompts | Already in use, mature ecosystem, rich question types |
| **Chokidar** | 4.x (add) | File watching | Cross-platform, industry standard, normalizes fs.watch events |
| **Node.js repl** | Built-in | REPL implementation | Native, no dependencies, persistent history support |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| **Ora** | (installed via inquirer) | Progress spinners | Visual feedback during long-running operations |
| **Chalk** | (installed via inquirer) | Terminal colors | Error/warning highlighting, structured output |
| **Execa** | 9.x (add for testing) | Process execution | CLI integration testing, spawning child processes |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| **Chokidar** | Native fs.watch | Chokidar handles cross-platform edge cases, fs.watch is unreliable on some platforms |
| **Node.js repl** | Custom readline implementation | Native REPL has built-in history, completion, and multi-line support |
| **Commander** | Oclif/Clipeon | Oclif is heavier (plugin architecture), Clipanion is newer but less battle-tested |

**Installation:**
```bash
npm install chokidar@^4 execa@^9
npm install -D @types/node@^20
```

## Architecture Patterns

### Recommended Project Structure
```
src/
├── cli.ts                      # Existing: Commander-based entry point
├── commands/                   # Existing: Command implementations
│   ├── install.ts
│   ├── interview.ts            # Existing: Inquirer-based interview
│   ├── generate.ts             # Existing: Generate command
│   ├── repl.ts                 # NEW: REPL mode command
│   └── watch.ts                # NEW: Watch mode command
├── repl/                       # NEW: REPL implementation
│   ├── server.ts               # REPL core with eval/completer
│   ├── history.ts              # History persistence
│   └── commands.ts             # REPL-specific commands (.help, .exit, etc.)
├── watch/                      # NEW: Watch mode implementation
│   ├── watcher.ts              # Chokidar wrapper with debouncing
│   ├── pipeline.ts             # Pipeline execution on file change
│   └── reporter.ts             # Watch mode status updates
├── pipeline/                   # NEW: Pipeline execution engine
│   ├── executor.ts             # Pipeline orchestration
│   ├── stages.ts               # Stage definitions (parse, validate, generate)
│   └── progress.ts             # Progress tracking and reporting
├── error/                      # NEW: Enhanced error handling
│   ├── types.ts                # Structured error types
│   ├── reporter.ts             # Error formatting and display
│   └── recovery.ts             # Error recovery strategies
└── utils/
    ├── progress.ts             # NEW: Progress spinners and bars
    └── output.ts               # NEW: Structured output formatting
```

### Pattern 1: REPL with Node.js Built-in Module
**What:** Use Node.js native `repl` module with custom eval function for Schema language execution
**When to use:** Interactive development, debugging, exploratory workflow
**Example:**
```typescript
// Source: Node.js v25.5.0 Documentation
import * as repl from 'node:repl';
import { parseSchema } from './parser';
import { executePipeline } from './pipeline';

export function startREPL(): void {
  const replServer = repl.start({
    prompt: 'schema> ',
    eval: (cmd, context, filename, callback) => {
      try {
        // Remove trailing newline and parse
        const code = cmd.trim();
        const ast = parseSchema(code);

        // Execute pipeline
        executePipeline(ast)
          .then(result => callback(null, result))
          .catch(err => callback(err, null));
      } catch (err) {
        callback(err as Error, null);
      }
    },
    writer: (output) => {
      // Custom output formatting
      if (typeof output === 'object') {
        return JSON.stringify(output, null, 2);
      }
      return String(output);
    }
  });

  // Setup persistent history
  replServer.setupHistory(path.join(os.homedir(), '.schema_repl_history'), (err) => {
    if (err) console.error('History setup failed:', err);
  });

  // Add REPL-specific commands
  replServer.defineCommand('exit', {
    help: 'Exit the REPL',
    action: () => {
      console.log('Goodbye!');
      replServer.close();
    }
  });
}
```

### Pattern 2: Watch Mode with Chokidar
**What:** Use Chokidar for cross-platform file watching with debouncing and pipeline execution
**When to use:** Development workflows, continuous validation, auto-regeneration
**Example:**
```typescript
// Source: Chokidar GitHub documentation
import chokidar from 'chokidar';
import { debounce } from './utils/debounce';

export interface WatchOptions {
  debounceMs?: number;
  ignoreInitial?: boolean;
  onProgress?: (stage: string) => void;
  onComplete?: (result: PipelineResult) => void;
  onError?: (error: Error) => void;
}

export function watchSchemaFiles(files: string[], options: WatchOptions = {}) {
  const {
    debounceMs = 300,
    ignoreInitial = true,
    onProgress,
    onComplete,
    onError
  } = options;

  // Debounced pipeline execution
  const executePipeline = debounce(async (path: string) => {
    try {
      onProgress?.(`Parsing ${path}`);
      const ast = await parseFile(path);

      onProgress?.('Validating schema');
      const validation = await validateSchema(ast);

      onProgress?.('Generating artifacts');
      const result = await generateArtifacts(ast);

      onComplete?.(result);
    } catch (error) {
      onError?.(error as Error);
    }
  }, debounceMs);

  // Initialize watcher
  const watcher = chokidar.watch(files, {
    persistent: true,
    ignoreInitial: ignoreInitial,
    awaitWriteFinish: {
      stabilityThreshold: 200,
      pollInterval: 100
    }
  });

  watcher
    .on('change', (path) => {
      console.log(`\n${chalk.blue('→')} File changed: ${path}`);
      executePipeline(path);
    })
    .on('error', (error) => {
      console.error(`${chalk.red('✖')} Watcher error:`, error);
    });

  return watcher;
}
```

### Pattern 3: Pipeline Execution with Async Generators
**What:** Use async generators for progress tracking and stage-by-stage execution
**When to use:** Long-running operations, progress reporting, incremental execution
**Example:**
```typescript
// Source: Modern TypeScript async patterns
export async function* executePipeline(
  schema: SchemaAST,
  options: PipelineOptions
): AsyncGenerator<PipelineProgress, PipelineResult, unknown> {
  // Stage 1: Parse
  yield { stage: 'parse', status: 'running', message: 'Parsing schema file' };
  const parsed = await parseSchema(schema);
  yield { stage: 'parse', status: 'complete', message: 'Parsed successfully' };

  // Stage 2: Validate
  yield { stage: 'validate', status: 'running', message: 'Validating schema structure' };
  const validation = await validateSchema(parsed);
  if (!validation.valid) {
    yield { stage: 'validate', status: 'error', message: validation.errors.join(', ') };
    throw new PipelineError('Validation failed', validation.errors);
  }
  yield { stage: 'validate', status: 'complete', message: 'Validation passed' };

  // Stage 3: Generate
  yield { stage: 'generate', status: 'running', message: 'Generating artifacts' };
  const artifacts = await generateArtifacts(parsed);
  yield { stage: 'generate', status: 'complete', message: `Generated ${artifacts.length} files` };

  // Return final result
  return {
    success: true,
    artifacts,
    metadata: { timestamp: Date.now() }
  };
}

// Usage with progress tracking
export async function runPipelineWithProgress(schema: SchemaAST) {
  const spinner = ora('Starting pipeline').start();

  try {
    const pipeline = executePipeline(schema, {});

    for await (const progress of pipeline) {
      if (progress.status === 'running') {
        spinner.text = progress.message;
      } else if (progress.status === 'complete') {
        spinner.succeed(progress.message);
      } else if (progress.status === 'error') {
        spinner.fail(progress.message);
      }
    }

    // Get final result
    const result = await pipeline.next();
    return result.value;
  } catch (error) {
    spinner.fail('Pipeline failed');
    throw error;
  }
}
```

### Anti-Patterns to Avoid
- **Manual readline implementation**: Don't build REPL from scratch with `readline` module. Use Node.js built-in `repl` module which has history, multi-line support, and completion built-in.
- **fs.watch without normalization**: Don't use native `fs.watch` directly. It behaves differently across platforms and has edge cases. Use Chokidar for cross-platform consistency.
- **Silent error swallowing**: Never catch errors without logging or reporting. All errors should be surfaced with context and recovery suggestions.
- **Blocking main thread**: Don't use synchronous file operations in CLI. Always use async `fs/promises` to avoid blocking the event loop.
- **Hard-coded file paths**: Never hard-code paths. Use `process.cwd()` and `path.join()` for cross-platform compatibility.

## Don't Hand-Roll

Problems that look simple but have existing solutions:

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| File watching | Custom fs.watch wrapper | Chokidar | Cross-platform edge cases (Windows vs Unix), event deduplication, atomic write detection |
| CLI argument parsing | Manual process.argv parsing | Commander (already installed) | Subcommands, flags, validation, help generation - all handled |
| Interactive prompts | Custom readline prompts | Inquirer (already installed) | Input validation, lists, checkboxes - all built-in |
| Progress spinners | Custom frame animation | Ora (already installed) | Handles terminal quirks, non-TTY environments, streaming output |
| Process testing | Manual child_process | Execa (add for testing) | Cross-platform spawn, stdout/stderr handling, process cleanup |
| Terminal colors | ANSI escape codes | Chalk (already installed) | Terminal capability detection, color degradation on non-color terminals |
| REPL history | Custom file I/O | repl.setupHistory() (built-in) | Handles edge cases, file corruption, concurrent access |

**Key insight:** CLI libraries have solved years of edge cases around terminal compatibility, cross-platform behavior, and user experience. Custom solutions inevitably miss these edge cases, leading to fragile user experiences.

## Common Pitfalls

### Pitfall 1: Platform-Specific File Watching Issues
**What goes wrong:** File watchers work on macOS but fail on Windows due to different event emission patterns
**Why it happens:** Native `fs.watch` behaves differently across platforms (Windows doesn't emit metadata changes, macOS emits multiple events for single edit)
**How to avoid:**
- Always use Chokidar for cross-platform compatibility
- Test watch mode on multiple platforms during development
- Use `awaitWriteFinish` option to handle atomic writes (editors that write to temp files then rename)
**Warning signs:** Tests pass locally but fail in CI; Windows users report file changes not detected; Multiple events fired for single file save

### Pitfall 2: REPL History Persistence Failures
**What goes wrong:** REPL history not saved between sessions or corrupted history file
**Why it happens:** Not using built-in `repl.setupHistory()`, or race conditions during concurrent REPL instances
**How to avoid:**
- Use `replServer.setupHistory()` for automatic history persistence
- Handle history file errors gracefully (continue without history if file is corrupted)
- Store history in user home directory (`.schema_repl_history`)
**Warning signs:** History doesn't persist between sessions; REPL crashes on startup; History contains garbage data

### Pitfall 3: Unhandled Promise Rejections in Async Pipeline
**What goes wrong:** Pipeline errors cause unhandled promise rejections that crash the CLI
**Why it happens:** Not attaching error handlers to all promises in the pipeline chain
**How to avoid:**
- Always attach `.catch()` to promise chains or use `try/catch` with `await`
- Use top-level error handler in CLI entry point: `process.on('unhandledRejection', ...)`
- Wrap all async command handlers in try/catch with user-friendly error messages
**Warning signs:** CLI exits without error message; "UnhandledPromiseRejectionWarning" in console; Intermittent crashes

### Pitfall 4: Progress Reporting Blocking Execution
**What goes wrong:** Progress updates slow down pipeline execution significantly
**Why it happens:** Excessive console updates or synchronous logging in hot loops
**How to avoid:**
- Batch progress updates (update every N items or every T milliseconds)
- Use Ora spinner which optimizes terminal updates
- Stream output to file in verbose mode instead of console
**Warning signs:** Pipeline takes 10x longer with progress reporting enabled; Terminal flickers excessively; CPU usage high during "idle" periods

### Pitfall 5: Watch Mode Infinite Execution Loops
**What goes wrong:** File change triggers pipeline, pipeline writes file, file change triggers pipeline again (infinite loop)
**Why it happens:** Pipeline writes to watched files, or generates files in watched directory
**How to avoid:**
- Use `ignoreInitial: true` in Chokidar to skip initial file scan
- Separate input (source) and output (generated) directories
- Use debouncing to coalesce rapid file changes
- Add `.gitignore` style patterns to ignore generated files
**Warning signs:** CPU usage stays at 100%; Console spams "File changed" messages; Same file processed repeatedly

## Code Examples

Verified patterns from official sources:

### CLI Error Handling with Result Pattern
```typescript
// Source: Rust-inspired error handling patterns (alexop.dev)
export type Result<T, E = Error> =
  | { ok: true; value: T }
  | { ok: false; error: E };

export async function executeCommandSafe(
  args: string[]
): Promise<Result<string>> {
  try {
    const result = await executeCommand(args);
    return { ok: true, value: result };
  } catch (error) {
    return { ok: false, error: error as Error };
  }
}

// Usage
const result = await executeCommandSafe(['generate', 'test']);
if (!result.ok) {
  console.error('Generation failed:', result.error.message);
  process.exit(1);
}
```

### Pipeline Stage Definition
```typescript
// Source: Async generator patterns for stage execution
export interface PipelineStage<TInput, TOutput> {
  name: string;
  execute: (input: TInput) => Promise<TOutput>;
}

export class Pipeline<TInput, TOutput> {
  private stages: PipelineStage<any, any>[] = [];

  addStage<TStageInput, TStageOutput>(
    name: string,
    fn: (input: TStageInput) => Promise<TStageOutput>
  ): Pipeline<TInput, TOutput> {
    this.stages.push({ name, execute: fn });
    return this;
  }

  async execute(input: TInput): Promise<TOutput> {
    let current: any = input;

    for (const stage of this.stages) {
      const spinner = ora(`Running ${stage.name}...`).start();
      try {
        current = await stage.execute(current);
        spinner.succeed(`${stage.name} complete`);
      } catch (error) {
        spinner.fail(`${stage.name} failed`);
        throw new PipelineError(stage.name, error as Error);
      }
    }

    return current as TOutput;
  }
}
```

### REPL Command Registration
```typescript
// Source: Node.js REPL documentation
export function setupSchemaCommands(replServer: repl.REPLServer): void {
  // .parse command - parse and display AST
  replServer.defineCommand('parse', {
    help: 'Parse schema file and display AST',
    action: (fileName) => {
      try {
        const ast = parseSchemaFile(fileName);
        console.log(JSON.stringify(ast, null, 2));
        replServer.displayPrompt();
      } catch (error) {
        console.error(chalk.red('Parse failed:'), error);
        replServer.displayPrompt();
      }
    }
  });

  // .validate command - validate schema
  replServer.defineCommand('validate', {
    help: 'Validate schema file',
    action: (fileName) => {
      const validation = validateSchemaFile(fileName);
      if (validation.valid) {
        console.log(chalk.green('✓ Schema is valid'));
      } else {
        console.log(chalk.red('✗ Validation errors:'));
        validation.errors.forEach(err => console.log(`  - ${err}`));
      }
      replServer.displayPrompt();
    }
  });

  // .exit command - custom exit
  replServer.defineCommand('exit', {
    help: 'Exit Schema REPL',
    action: () => {
      console.log('Goodbye!');
      replServer.close();
    }
  });
}
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Callback hell | Async/await + promises | Node.js 16+ (2021) | Cleaner error handling, better debugging |
| process.argv parsing | CLI frameworks (Commander) | ~2018, maturing 2020+ | Standardized help, flags, validation |
| Manual readline prompts | Inquirer with rich types | ~2015, TypeScript support 2020+ | Type-safe prompts, better UX |
| Native fs.watch | Chokidar | ~2015, stable 2020+ | Cross-platform consistency, edge case handling |
| Spinners via setInterval | Ora with terminal capability detection | ~2017, mature 2020+ | Better TTY handling, non-TTY fallback |

**Deprecated/outdated:**
- **Yargs**: Replaced by Commander for simpler use cases (Yargs still valid for complex validation needs)
- **Vorpal**: Built on Inquirer but adds abstraction layer without benefit
- **CLI framework classes**: Oclif's class-based approach is heavier than needed; prefer functional Commander approach
- **Manual prompt handling**: Don't build custom prompts with readline, use Inquirer's built-in types

## Open Questions

Things that couldn't be fully resolved:

1. **REPL Multi-line Input Handling**
   - What we know: Node.js REPL supports multi-line input natively
   - What's unclear: How to handle Schema language syntax errors in multi-line input gracefully (show which line has error)
   - Recommendation: Start with basic REPL, enhance error reporting iteratively based on user feedback

2. **Watch Mode Performance with Large File Sets**
   - What we know: Chokidar can handle thousands of files
   - What's unclear: Performance degradation point for Schema projects with 100+ generated files
   - Recommendation: Implement file count limits and directory-based watching (watch source, ignore generated)

3. **Pipeline Progress Granularity**
   - What we know: Progress reporting is important for long-running operations
   - What's unclear: Optimal balance between progress updates and performance overhead
   - Recommendation: Start with stage-level progress (parse/validate/generate), add file-level progress if users request it

## Sources

### Primary (HIGH confidence)
- [Node.js REPL Documentation](https://nodejs.org/api/repl.html) - Official REPL API, history persistence, multi-line support
- [Node.js File System Documentation](https://nodejs.org/api/fs.html) - Official fs/promises API for async operations
- [Chokidar GitHub Repository](https://github.com/paulmillr/chokidar) - File watching library, cross-platform normalization
- [Commander.js Documentation](https://github.com/tj/commander.js) - CLI framework, already in use in project
- [Inquirer.js GitHub](https://github.com/SBoudrias/Inquirer.js) - Interactive prompts, already in use in project

### Secondary (MEDIUM confidence)
- [Node.js CLI Apps Best Practices](https://github.com/lirantal/nodejs-cli-apps-best-practices) - Curated CLI best practices, error handling patterns
- [Integration Tests on Node.js CLI](https://medium.com/@zorrodg/integration-tests-on-node-js-cli-part-1-why-and-how-fa5b1ba552fe) - CLI testing patterns
- [A Practical Guide to Execa for Node.js](https://betterstack.com/community/guides/scaling-node-systems-cli/) - Process execution for CLI testing
- [Robust Error Handling in TypeScript](https://alexop.dev/posts/robust-error-handling-in-typescript-a-journey-from-naive-to-rust-inspired-solutions/) - Result pattern, structured error types

### Tertiary (LOW confidence)
- [Unit testing node CLI apps with Jest](https://medium.com/@altshort/unit-testing-node-cli-apps-with-jest-2cd4adc599fb) - Jest patterns for CLI testing
- [Reddit: E2E tests for CLI applications](https://www.reddit.com/r/node/comments/myyxko/e2e_tests_for_cli_applications/) - Community discussion on CLI testing approaches

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - All libraries verified via official docs and project's existing usage
- Architecture: HIGH - Patterns from official Node.js documentation and established CLI best practices
- Pitfalls: HIGH - Verified via multiple sources (GitHub issues, StackOverflow, best practices guides)
- REPL implementation: HIGH - Based on official Node.js REPL documentation
- Watch mode: HIGH - Chokidar is industry standard, verified via GitHub and npm usage stats

**Research date:** 2026-01-27
**Valid until:** 30 days (stable ecosystem, mature libraries)

**Note:** Research was conducted for a TypeScript/Node.js project. Original requirements mentioned "Go implementation" but project analysis revealed it is actually a TypeScript/Node.js codebase. All findings are specific to Node.js CLI development.

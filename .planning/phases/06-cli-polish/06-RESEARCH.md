# Phase 6: CLI Polish - Research

**Researched:** 2026-01-27
**Domain:** Node.js CLI user experience (Commander.js + Inquirer.js)
**Confidence:** HIGH

## Summary

This phase transforms the existing Schema CLI from a functional tool into a polished user experience. The current CLI uses Commander.js v12.1 with Inquirer.js v9.3.7 for prompts but lacks: first-run onboarding, helpful error messages, progressive disclosure, and organized command namespacing.

**Primary recommendation:** Keep the existing Commander.js + Inquirer.js stack (both are mature and well-maintained), add `conf` (Sindre Sorhus) for config/state persistence, and implement an interactive wizard help system using existing @inquirer/prompts. No new CLI framework needed—this is pure UX polish.

## Standard Stack

### Core (Already Installed)
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| commander | ^12.1.0 | CLI framework with subcommands | Most popular Node.js CLI framework, excellent subcommand support via `addCommand()` |
| @inquirer/prompts | ^8.2.0 | Interactive prompts | Modern ESM-compatible Inquirer, maintained by Inquirer team |
| inquirer | ^9.3.7 | Legacy prompts (already in use) | Existing dependency, can consolidate to @inquirer/prompts |

### Supporting (To Add)
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| conf | ^11.0.0 | Config/state persistence | First-run detection, tutorial completion tracking |
| chalk | ^5.3.0 | Terminal colors | Error categorization, visual emphasis |
| ora | ^8.0.0 | Loading spinners | Progress feedback during LLM operations |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| commander + inquirer | oclif | Overkill for current scope—oclif is a full framework with plugin system, more boilerplate |
| conf | configstore | conf is newer (2023), better TypeScript support, configstore is unmaintained since 2021 |
| @inquirer/prompts | prompts | @inquirer/prompts has richer input types (select, checkbox), better styling |

**Installation:**
```bash
npm install conf chalk ora
```

## Architecture Patterns

### Recommended Command Structure

Current flat structure:
```
schema interview [domain]
schema generate <domain>
schema install <domain>
```

Target workflow-based namespacing:
```
schema
├── interview/
│   ├── start [domain]
│   └── list
├── generate/
│   ├── <domain>           (default command)
│   └── validate <domain>   (dry-run alias)
├── install/
│   ├── <domain>           (default command)
│   └── preview <domain>    (dry-run alias)
├── tutorial               (first-run walkthrough)
└── wizard                 (interactive help)
```

### Pattern 1: Commander.js Subcommands with `addCommand()`

**What:** Commander's `addCommand()` method attaches pre-configured subcommands to create hierarchical command structures.

**When to use:** Organizing related commands under workflow namespaces.

**Example:**
```typescript
// Source: https://github.com/tj/commander.js/blob/master/Readme.md
import { Command } from 'commander';

const program = new Command();

// Create interview subcommand group
const interviewCmd = new Command('interview')
  .description('Interview workflows');

interviewCmd.command('start [domain]')
  .description('Start a new interview for a domain')
  .action(startInterview);

interviewCmd.command('list')
  .description('List all interviewed domains')
  .action(listInterviews);

program.addCommand(interviewCmd);

// Similar structure for generate/ and install/
```

### Pattern 2: First-Run Detection with `conf`

**What:** Use `conf` package to persist state in `~/.config/schema/` for first-run detection and tutorial completion.

**When to use:** Detecting first-time users, tracking tutorial completion, persisting user preferences.

**Example:**
```typescript
// Source: https://github.com/sindresorhus/conf
import Conf from 'conf';

const schemaConfig = new Conf({
  projectName: 'schema',
  projectVersion: '0.1.0',
  projectSuffix: '' // Default is '-cli' but we want clean 'schema'
});

// First-run detection
function isFirstRun(): boolean {
  return !schemaConfig.has('completedTutorial');
}

function markTutorialComplete(): void {
  schemaConfig.set('completedTutorial', true);
  schemaConfig.set('tutorialVersion', '0.1.0');
}

// Per-version first-run (for showing new features)
function isFirstRunForVersion(version: string): boolean {
  const key = `seenVersion_${version}`;
  if (!schemaConfig.has(key)) {
    schemaConfig.set(key, true);
    return true;
  }
  return false;
}
```

### Pattern 3: Interactive Wizard with @inquirer/prompts

**What:** Use `@inquirer/select` and `@inquirer/confirm` for guided help that asks "What do you want to do?" instead of listing commands.

**When to use:** Primary help interface, onboarding flow, uncertain user guidance.

**Example:**
```typescript
// Source: Based on @inquirer/prompts patterns
import select from '@inquirer/select';
import confirm from '@inquirer/confirm';

async function showWizard(): Promise<void> {
  const action = await select({
    message: 'What would you like to do?',
    choices: [
      {
        name: 'Create a new domain methodology',
        description: 'Start an interview to define your domain',
        value: 'interview',
      },
      {
        name: 'Generate files for an existing domain',
        description: 'Create Claude Code skills from your interview',
        value: 'generate',
      },
      {
        name: 'Install domain to Claude Code',
        description: 'Copy generated files to your skills directory',
        value: 'install',
      },
      {
        name: 'Run the interactive tutorial',
        description: 'Learn how Schema works with a guided example',
        value: 'tutorial',
      },
      {
        name: 'Exit',
        description: 'Close Schema',
        value: 'exit',
      },
    ],
  });

  // Execute selected action
}
```

### Pattern 4: Error Categorization with Throw-and-Catch

**What:** Low-level functions throw categorized errors, top-level command handlers catch and format user-friendly messages.

**When to use:** All error handling—this is the recommended CLI pattern per [Chloe Zhou's Medium article](https://medium.com/@czhoudev/error-handling-in-cli-tools-a-practical-pattern-thats-worked-for-me-6c658a9141a9).

**Example:**
```typescript
// Source: https://medium.com/@czhoudev/error-handling-in-cli-tools-a-practical-pattern-thats-worked-for-me-6c658a9141a9

// Custom error types
class CliError extends Error {
  constructor(
    message: string,
    public category: 'user' | 'system' | 'validation' | 'installation',
    public recoverable: boolean = false,
    public fixCommand?: string
  ) {
    super(message);
    this.name = 'CliError';
  }
}

// Low-level: throw with context
async function loadDomainModel(domain: string): Promise<DomainModelIR> {
  const exists = await domainModelExists(domain);
  if (!exists) {
    throw new CliError(
      `No interview found for '${domain}'`,
      'user',
      true,
      `schema interview start ${domain}`
    );
  }
  // ... load logic
}

// Top-level: catch and format
program.command('generate <domain>')
  .action(async (domain) => {
    try {
      await generateDomain(domain);
    } catch (error) {
      if (error instanceof CliError) {
        console.error(formatCliError(error));
        if (error.recoverable && error.fixCommand) {
          const shouldFix = await confirm({
            message: `Would you like to run '${error.fixCommand}' now?`,
          });
          if (shouldFix) {
            // Execute fix
          }
        }
      }
      process.exit(1);
    }
  });

function formatCliError(error: CliError): string {
  const colors = {
    user: 'red',
    system: 'yellow',
    validation: 'magenta',
    installation: 'cyan',
  };
  const icon = {
    user: '',
    system: '',
    validation: '',
    installation: '',
  };
  return chalk[colors[error.category]](
    `${icon[error.category]} ${error.message}`
  );
}
```

### Anti-Patterns to Avoid

- **Over-organizing:** Don't create more than 2 levels of subcommands (`schema group/sub/action` is too deep)
- **Silent failures:** Always exit with non-zero code on error
- **Technical error messages:** Never show stack traces to end users
- **Aggressive auto-fix:** Always ask before running fix commands
- **Help dumping:** Static `--help` should be brief, interactive wizard does the heavy lifting

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Config persistence | Manual file I/O for state | `conf` package | Handles XDG config dirs, cross-platform paths, JSON parsing |
| First-run detection | Custom flag files or env checks | `conf` with boolean flag | Already persisted, supports per-version detection |
| Command parsing | Manual argv parsing | Commander subcommands | Handles validation, help generation, argument parsing |
| Interactive prompts | readline with manual UI | @inquirer/prompts | Handles arrow keys, selection, validation, styling |
| Loading spinners | Custom interval log output | `ora` | Handles frames, cursor hiding, color persistence |

**Key insight:** CLI UX has been solved—use established libraries rather than building custom state management or prompt systems.

## Common Pitfalls

### Pitfall 1: Breaking Existing Command Invocations

**What goes wrong:** Adding namespacing changes command names from `schema interview` to `schema interview start`, breaking user muscle memory and any existing documentation/scripts.

**Why it happens:** Treating namespacing as a pure refactoring without considering backward compatibility.

**How to avoid:**
- Keep the old commands as aliases: `schema interview [domain]` calls `schema interview start [domain]`
- Document the new preferred syntax but don't remove old syntax
- Use deprecation warnings rather than hard breaks

**Warning signs:** Breaking changes in patch/minor versions.

### Pitfall 2: Over-Teaching in Tutorial

**What goes wrong:** Tutorial explains every flag and option, overwhelming first-time users who just want to see it work.

**Why it happens:** Equating "comprehensive" with "helpful"—tutorial tries to be documentation.

**How to avoid:**
- Tutorial should be one complete workflow (interview -> generate -> install)
- Mention advanced features exist, don't explain them
- No dry-run simulations—create real files, then clean up
- Target 5-10 minutes, not 30+

**Warning signs:** Tutorial has "sections" or requires scrolling to complete.

### Pitfall 3: Error Messages That Blame the System

**What goes wrong:** Errors say "system failed" or "internal error" even when it's a user mistake (missing file, wrong domain).

**Why it happens:** Catching errors at the wrong layer and losing context about what went wrong.

**How to avoid:**
- Categorize errors: user errors (input), system errors (LLM/down), validation (generated content), installation (permissions)
- User errors: admit what was wrong, offer fix
- System errors: apologize, explain what failed, suggest retry
- Never show stack traces

**Warning signs:** Error message ends with a period instead of offering next step.

### Pitfall 4: Static Help That Tries to Do Everything

**What goes wrong:** `--help` output is 50+ lines, scrolls off screen, includes examples for every command.

**Why it happens:** Using `--help` as both reference documentation and quick reference.

**How to avoid:**
- Static `--help`: Command overview only, one line per command
- Interactive wizard: Examples, explanations, "what do you want to do?"
- Progressive disclosure: Show basic commands first, advanced marked separately

**Warning signs:** `--help` output requires scrolling to read.

## Code Examples

### Creating Command Groups with addCommand

```typescript
// Source: Commander.js documentation
import { Command } from 'commander';

const program = new Command();

// Interview workflow
const interviewCmd = new Command('interview')
  .description('Domain interview workflows');

interviewCmd
  .command('start [domain]', { isDefault: true })
  .description('Start a new domain interview')
  .option('-o, --overwrite', 'Overwrite existing domain')
  .action(startInterview);

interviewCmd
  .command('list')
  .description('List all interviewed domains')
  .action(listInterviews);

program.addCommand(interviewCmd);

// Generate workflow
const generateCmd = new Command('generate')
  .description('Generate methodology files from domain model');

generateCmd
  .command('<domain>', { isDefault: true })
  .description('Generate files for a domain')
  .option('-d, --dry-run', 'Validate without writing')
  .option('--use-content', 'Enable LLM content')
  .action(generateDomain);

generateCmd
  .command('validate <domain>')
  .description('Validate domain model (alias for --dry-run)')
  .action(validateDomain);

program.addCommand(generateCmd);

// Handle backward compatibility: `schema interview [domain]` -> `schema interview start [domain]`
program
  .command('interview [domain]')
  .description('Start a domain interview (use "schema interview start" for more options)')
  .action(async (domain) => {
    // Delegate to subcommand
    await interviewCmd.parseAsync(['start', domain].filter(Boolean));
  });
```

### First-Run Detection and Tutorial Trigger

```typescript
// Source: Based on conf package documentation
import Conf from 'conf';
import select from '@inquirer/select';
import chalk from 'chalk';

const config = new Conf({ projectName: 'schema' });

export async function checkFirstRun(): Promise<boolean> {
  const hasCompletedTutorial = config.get('completedTutorial', false);

  if (!hasCompletedTutorial) {
    console.log(chalk.bold('\n Welcome to Schema!\n'));
    console.log('Schema generates domain-specific methodology for Claude Code.');
    console.log('Let\'s walk through a quick example to show you how it works.\n');

    const shouldRun = await select({
      message: 'Ready to start?',
      choices: [
        { name: 'Yes, run the tutorial', value: 'yes' },
        { name: 'Skip, I\'ll explore myself', value: 'skip' },
        { name: 'Run tutorial later', value: 'later' },
      ],
    });

    if (shouldRun === 'yes') {
      await runTutorial();
      return true;
    } else if (shouldRun === 'skip') {
      config.set('completedTutorial', true);
      console.log(chalk.yellow('\nYou can run the tutorial anytime with: schema tutorial\n'));
    }
  }

  return false;
}

export async function runTutorial(): Promise<void> {
  const tutorialDomain = 'tutorial-example';

  // Step 1: Interview
  console.log(chalk.cyan('\n=== Step 1: Interview ===\n'));
  console.log('Let\'s create a simple domain: "Personal Task Management"');
  // ... run interview with preset answers

  // Step 2: Generate
  console.log(chalk.cyan('\n=== Step 2: Generate ===\n'));
  console.log('Generating methodology files...');
  // ... run generate

  // Step 3: Install
  console.log(chalk.cyan('\n=== Step 3: Install ===\n'));
  console.log('Installing to Claude Code skills directory...');
  // ... run install

  // Cleanup
  console.log(chalk.cyan('\n=== Cleanup ===\n'));
  console.log('Removing tutorial files...');
  // ... delete tutorial domain

  console.log(chalk.green('\n Tutorial complete!\n'));
  console.log('You now understand the Schema workflow.');
  console.log('Advanced flags are available -- use the wizard to explore more.\n');

  config.set('completedTutorial', true);
}
```

### Hint System

```typescript
// Source: Design pattern - contextual hints after command output
interface HintContext {
  command: string;
  state: 'success' | 'error' | 'partial';
  nextSteps?: string[];
}

export function showHint(context: HintContext): void {
  const hints: Record<string, string> = {
    'interview/start:success': 'Next step: schema generate <domain>',
    'generate:success': 'Next step: schema install <domain>',
    'install:success': 'Methodology installed! Restart Claude Code to see changes.',
    'interview/start:missing-domain': 'Run "schema interview start <domain>" first',
    'generate:missing-files': 'Run "schema generate <domain>" first',
  };

  const key = `${context.command}:${context.state}`;
  const hint = hints[key];

  if (hint) {
    console.log(chalk.dim(`\n${hint}\n`));
  }
}
```

### Auto-Fix with Confirmation

```typescript
// Source: Based on error handling pattern research
import confirm from '@inquirer/confirm';
import { execSync } from 'node:child_process';

interface RecoverableError {
  message: string;
  fixCommand: string;
  explanation?: string;
}

async function handleError(error: RecoverableError): Promise<void> {
  console.log(chalk.red(`\n ${error.message}\n`));

  if (error.explanation) {
    console.log(chalk.dim(error.explanation));
  }

  console.log(chalk.cyan(`\nSuggested fix: schema ${error.fixCommand}\n`));

  const shouldFix = await confirm({
    message: 'Run this fix now?',
    default: true,
  });

  if (shouldFix)) {
    console.log(chalk.dim('Running fix...'));
    try {
      // Execute the fix command
      execSync(`schema ${error.fixCommand}`, { stdio: 'inherit' });
      console.log(chalk.green('\nFix applied! Please try your command again.\n'));
    } catch (fixError) {
      console.log(chalk.yellow('\nFix failed. You can run it manually:\n'));
      console.log(chalk.cyan(`  schema ${error.fixCommand}\n`));
    }
  }
}
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Flat command list (`schema interview`) | Workflow groups (`schema interview/start`) | 2020s | Better discoverability, scales to more commands |
| Static help only | Interactive wizard + static reference | 2020s | Wizards guide, reference supports power users |
| Stack traces on error | Categorized friendly messages | 2020s | Users understand what to do next |
| Welcome message on first run | Interactive tutorial walkthrough | 2020s | Users learn by doing, not reading |
| Manual config file handling | `conf` package for state | 2020+ | Cross-platform config dirs, cleaner code |

**Deprecated/outdated:**
- `inquirer` (legacy package): Use `@inquirer/prompts` for ESM compatibility
- `configstore`: Unmaintained since 2021, replaced by `conf`
- Manual flag-based state: Use `conf` for persistent state
- Long help text: Use wizard for guided help, keep `--help` brief

## Open Questions

1. **Should tutorial preset domains be stored in code or config files?**
   - What we know: Need 2-3 neutral example domains
   - What's unclear: Whether they should be hardcoded or extensible
   - Recommendation: Hardcode 3 presets (creative, technical, business) in code for v0.1.0, extensible config later

2. **How should hints be contextualized to command output state?**
   - What we know: Hints should appear after command completion
   - What's unclear: Exact state mapping (success/error/partial -> hint)
   - Recommendation: Create a hint registry mapping `{command}:{state}` to hint strings, start with 5-10 core hints

3. **Should the wizard remember previous selections?**
   - What we know: Wizard is primary help interface
   - What's unclear: Whether to remember domain choices, recent commands
   - Recommendation: Don't remember in v0.1.0—adds complexity, users may want different domains

## Sources

### Primary (HIGH confidence)
- [Commander.js Official README](https://github.com/tj/commander.js/blob/master/Readme.md) - subcommand patterns, addCommand() usage
- [The Definitive Guide to Commander.js (BetterStack, March 2025)](https://betterstack.com/community/guides/scaling-nodejs/commander-explained/) - comprehensive Commander patterns
- [Error Handling in CLI Tools (Medium, Chloe Zhou, June 2025)](https://medium.com/@czhoudev/error-handling-in-cli-tools-a-practical-pattern-thats-worked-for-me-6c658a9141a9) - throw-and-catch pattern, error categorization
- [Progressive Disclosure (Nielsen Norman Group)](https://www.nngroup.com/articles/progressive-disclosure/) - UX principles for CLI progressive disclosure
- [conf package documentation](https://github.com/sindresorhus/conf) - config persistence, first-run detection
- [@inquirer/prompts examples (CodeSandbox)](https://codesandbox.io/examples/package/@inquirer/prompts) - select, confirm, input patterns

### Secondary (MEDIUM confidence)
- [oclif Command Documentation](https://oclif.github.io/docs/commands/) - organizational namespacing patterns (for reference, not switching frameworks)
- [nodejs-cli-apps-best-practices (Liran Tal, GitHub)](https://github.com/lirantal/nodejs-cli-apps-best-practices) - CLI configuration and error handling patterns
- [Inquirer.js tutorial (Geshan, March 2023)](https://geshan.com.np/blog/2023/03/inquirer-js/) - prompt patterns, validation

### Tertiary (LOW confidence)
- [first-run package (sindresorhus)](https://github.com/sindresorhus/first-run) - Per-version first-run detection (considered but conf is sufficient)
- Various WebSearch results on CLI UX 2026 - General trends, no specific patterns adopted without verification

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - Commander.js and Inquirer.js are industry standard, well-documented
- Architecture: HIGH - addCommand() pattern is verified from official docs, conf package from author's repo
- Error handling: HIGH - Throw-and-catch pattern verified from recent (2025) authoritative source
- Pitfalls: MEDIUM - Based on UX principles from NNGroup and CLI best practices, less specific code examples

**Research date:** 2026-01-27
**Valid until:** 2026-03-01 (60 days - CLI ecosystem is stable, verified sources are recent)

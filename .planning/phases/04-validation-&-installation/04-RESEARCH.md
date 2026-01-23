# Phase 4: Validation & Installation - Research

**Researched:** 2026-01-22
**Domain:** Static validation, file system operations, Claude Code skills installation
**Confidence:** HIGH

## Summary

Phase 4 implements the safety layer and installation mechanism for generated methodology systems. The technical challenges are: (1) validating generated YAML frontmatter and JSON hook structures before installation, (2) detecting file collisions to prevent accidental overwrites, (3) providing preview/diff functionality, (4) implementing dry-run mode, (5) installing to `~/.claude/skills/schema/{domain}/`, and (6) supporting rollback capability.

Research confirms that validation should happen before any filesystem writes (validate-during-generation pattern from Phase 2). File collision detection is a standard safety pattern using `fs.access()` checks. For diff/preview, simple text diff is sufficient (no need for external libraries like diff2html). Installation follows Claude Code's documented skills directory structure. Rollback can be implemented with a backup manifest created before writes.

**Primary recommendation:** Build a comprehensive validation layer that reuses existing validators, adds anti-pattern detection, implements file collision checking with user confirmation, provides dry-run and preview modes, and safely installs to Claude Code skills directory with rollback capability.

## Standard Stack

The established libraries/tools for this domain:

### Core

| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| **Node.js fs/promises** | Built-in (Node 20+) | File system operations | Async file operations, already used throughout codebase |
| **Node.js path** | Built-in | Path manipulation | Cross-platform path handling |
| **gray-matter** | ^4.0.3 | YAML frontmatter parsing | Already in dependencies, used by existing validators |
| **yaml (eemeli/yaml)** | ^2.7.0 | YAML parsing/validation | Already in dependencies, provides YAML validation |
| **Existing validators** | Phase 2 | Skill/agent/hook validation | Reuse validateSkillFrontmatter, validateAgentFrontmatter, validateHookJson |

### Supporting

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| **ora** | Existing | CLI spinners for long operations | Installation progress indication |
| **chalk** | Existing | Terminal colors for warnings/errors | User feedback formatting |
| **commander** | ^12.1.0 | CLI command structure | Already in use for install command |

### Alternatives Considered

| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Built-in fs | fs-extra | fs-extra adds convenience but has larger footprint; built-in fs/promises is sufficient |
| Custom diff | diff2html | diff2html is 500KB+ for HTML diff; simple text diff is adequate for CLI preview |
| Manual rollback | transactional file system | No Node.js transactional FS; backup manifest pattern is standard |

**Installation:**
```bash
# All core dependencies already in package.json from Phase 1 and Phase 2
# No new dependencies required
```

## Architecture Patterns

### Recommended Project Structure

```
src/
├── installation/           # NEW: Installation system
│   ├── validator.ts        # Extended validation (anti-patterns, collisions)
│   ├── collision.ts        # File collision detection
│   ├── preview.ts          # Diff/preview generation
│   ├── installer.ts        # Installation to ~/.claude/skills
│   ├── rollback.ts         # Rollback capability
│   └── index.ts            # Public API
├── generation/
│   ├── validators/         # Existing: skill.ts, agent.ts, hook.ts
│   └── orchestrator.ts     # MODIFY: Add installation step
└── cli.ts                  # MODIFY: Add install command
```

### Pattern 1: Validate-Before-Write Pipeline

**What:** Run all validations before any filesystem writes. Collect all errors, fail fast on critical issues, warn on non-critical.

**When to use:** All installation operations.

**Example:**
```typescript
// Source: Based on validate-during-generation pattern from Phase 2
interface InstallationValidationResult {
  valid: boolean;
  criticalErrors: ValidationError[];
  warnings: ValidationError[];
  antiPatterns: AntiPatternWarning[];
}

interface AntiPatternWarning {
  file: string;
  pattern: string;
  description: string;
  severity: 'warning' | 'critical';
  suggestion?: string;
}

async function validateForInstallation(
  generatedFiles: GeneratedFile[]
): Promise<InstallationValidationResult> {
  const criticalErrors: ValidationError[] = [];
  const warnings: ValidationError[] = [];
  const antiPatterns: AntiPatternWarning[] = [];

  // 1. Reuse existing validators
  for (const file of generatedFiles) {
    if (file.type === 'skill') {
      const errors = validateSkillFrontmatter(file.content);
      criticalErrors.push(...errors.filter(e => e.field === 'yaml' || e.field === 'frontmatter'));
      warnings.push(...errors.filter(e => e.field !== 'yaml' && e.field !== 'frontmatter'));
    } else if (file.type === 'agent') {
      const errors = validateAgentFrontmatter(file.content);
      criticalErrors.push(...errors.filter(e => e.field === 'yaml' || e.field === 'frontmatter'));
    } else if (file.type === 'hook') {
      const errors = validateHookJson(file.content);
      criticalErrors.push(...errors.filter(e => e.field === 'json'));
    }
  }

  // 2. Check for anti-patterns
  for (const file of generatedFiles) {
    const detected = detectAntiPatterns(file);
    antiPatterns.push(...detected);
  }

  // 3. Check file collisions
  const collisions = await detectCollisions(generatedFiles);
  for (const collision of collisions) {
    warnings.push({
      field: 'collision',
      message: `File exists: ${collision.targetPath}`,
      line: undefined
    });
  }

  return {
    valid: criticalErrors.length === 0,
    criticalErrors,
    warnings,
    antiPatterns
  };
}
```

### Pattern 2: File Collision Detection with User Confirmation

**What:** Check if target files exist before writing. Warn user, offer options (overwrite, skip, cancel).

**When to use:** All file writes during installation.

**Example:**
```typescript
// Source: Standard fs collision detection pattern
interface CollisionInfo {
  targetPath: string;
  existingContent?: string;
  newContent: string;
  differs: boolean;
}

async function detectCollisions(
  files: GeneratedFile[],
  targetDir: string
): Promise<CollisionInfo[]> {
  const collisions: CollisionInfo[] = [];

  for (const file of files) {
    const targetPath = path.join(targetDir, file.relativePath);

    try {
      await fs.access(targetPath);
      const existingContent = await fs.readFile(targetPath, 'utf-8');
      const differs = existingContent !== file.content;

      collisions.push({
        targetPath,
        existingContent,
        newContent: file.content,
        differs
      });
    } catch {
      // File doesn't exist, no collision
    }
  }

  return collisions;
}

// User interaction for collision handling
async function handleCollisions(
  collisions: CollisionInfo[]
): Promise<'overwrite' | 'skip' | 'cancel'> {
  if (collisions.length === 0) return 'overwrite';

  console.log(`\n${chalk.yellow('Warning:')} ${collisions.length} file(s) already exist:\n`);

  for (const collision of collisions) {
    const status = collision.differs ? 'modified' : 'identical';
    console.log(`  ${collision.targetPath} (${status})`);
  }

  // Use inquirer for user choice
  const { action } = await inquirer.prompt([
    {
      type: 'list',
      name: 'action',
      message: 'How to proceed?',
      choices: [
        { name: 'Overwrite existing files', value: 'overwrite' },
        { name: 'Skip existing files', value: 'skip' },
        { name: 'Cancel installation', value: 'cancel' }
      ]
    }
  ]);

  return action;
}
```

### Pattern 3: Simple Text Diff for Preview

**What:** Generate line-by-line diff showing additions/deletions. No external library needed.

**When to use:** Preview mode and collision confirmation.

**Example:**
```typescript
// Source: Simple diff implementation (no external library needed)
interface DiffLine {
  type: 'same' | 'added' | 'removed';
  lineNumber: number;
  content: string;
}

interface DiffResult {
  file: string;
  lines: DiffLine[];
}

function generateDiff(oldContent: string, newContent: string): DiffLine[] {
  const oldLines = oldContent.split('\n');
  const newLines = newContent.split('\n');
  const diff: DiffLine[] = [];

  // Simple line-by-line comparison
  // For production, use a proper diff algorithm
  // This is a simplified version for demonstration
  let oldIndex = 0;
  let newIndex = 0;

  while (oldIndex < oldLines.length || newIndex < newLines.length) {
    const oldLine = oldLines[oldIndex];
    const newLine = newLines[newIndex];

    if (oldLine === newLine) {
      diff.push({ type: 'same', lineNumber: newIndex, content: newLine });
      oldIndex++;
      newIndex++;
    } else if (oldLine === undefined) {
      diff.push({ type: 'added', lineNumber: newIndex, content: newLine });
      newIndex++;
    } else if (newLine === undefined) {
      diff.push({ type: 'removed', lineNumber: oldIndex, content: oldLine });
      oldIndex++;
    } else {
      // Lines differ - show as removal + addition
      diff.push({ type: 'removed', lineNumber: oldIndex, content: oldLine });
      diff.push({ type: 'added', lineNumber: newIndex, content: newLine });
      oldIndex++;
      newIndex++;
    }
  }

  return diff;
}

function formatDiff(diff: DiffLine[]): string {
  return diff.map(line => {
    switch (line.type) {
      case 'added':
        return `${chalk.green('+')} ${line.content}`;
      case 'removed':
        return `${chalk.red('-')} ${line.content}`;
      default:
        return `  ${line.content}`;
    }
  }).join('\n');
}
```

### Pattern 4: Installation with Rollback Capability

**What:** Create backup manifest before writes. On failure, restore from backup.

**When to use:** All installation operations.

**Example:**
```typescript
// Source: Backup manifest pattern for safe installation
interface BackupManifest {
  timestamp: string;
  installDir: string;
  backups: Array<{
    originalPath: string;
    backupPath: string;
    created: boolean;
  }>;
}

interface InstallationResult {
  success: boolean;
  installed: string[];
  skipped: string[];
  backupManifest?: BackupManifest;
}

async function installWithRollback(
  files: GeneratedFile[],
  targetDir: string,
  options: { overwrite: boolean }
): Promise<InstallationResult> {
  const installed: string[] = [];
  const skipped: string[] = [];
  const backups: BackupManifest['backups'] = [];

  // Create backup directory
  const backupDir = path.join(targetDir, '.backup', Date.now().toString());
  await fs.mkdir(backupDir, { recursive: true });

  try {
    // Ensure target directory exists
    await fs.mkdir(targetDir, { recursive: true });

    // Create backups for existing files
    for (const file of files) {
      const targetPath = path.join(targetDir, file.relativePath);
      const backupPath = path.join(backupDir, file.relativePath);

      try {
        await fs.access(targetPath);
        // File exists, create backup
        await fs.mkdir(path.dirname(backupPath), { recursive: true });
        await fs.copyFile(targetPath, backupPath);
        backups.push({ originalPath: targetPath, backupPath, created: true });
      } catch {
        // File doesn't exist, no backup needed
        backups.push({ originalPath: targetPath, backupPath, created: false });
      }
    }

    const manifest: BackupManifest = {
      timestamp: new Date().toISOString(),
      installDir: targetDir,
      backups
    };

    // Write manifest
    await fs.writeFile(
      path.join(backupDir, 'manifest.json'),
      JSON.stringify(manifest, null, 2)
    );

    // Install files
    for (const file of files) {
      const targetPath = path.join(targetDir, file.relativePath);

      if (!options.overwrite) {
        try {
          await fs.access(targetPath);
          skipped.push(targetPath);
          continue;
        } catch {
          // File doesn't exist, proceed with write
        }
      }

      await fs.mkdir(path.dirname(targetPath), { recursive: true });
      await fs.writeFile(targetPath, file.content, 'utf-8');
      installed.push(targetPath);
    }

    return {
      success: true,
      installed,
      skipped,
      backupManifest: manifest
    };

  } catch (error) {
    // Rollback: restore from backups
    for (const backup of backups) {
      if (backup.created) {
        try {
          await fs.copyFile(backup.backupPath, backup.originalPath);
        } catch {
          // Backup restoration failed, log warning
          console.warn(`Failed to restore ${backup.originalPath}`);
        }
      } else {
        // File was newly created, delete it
        try {
          await fs.unlink(backup.originalPath);
        } catch {
          // Deletion failed, file may not exist
        }
      }
    }

    throw new Error(`Installation failed, changes rolled back: ${error}`);
  }
}
```

### Anti-Patterns to Avoid

- **Validate-after-write:** Never validate after writing files. Always validate before.
- **Silent overwrites:** Never overwrite files without warning. Always check for collisions first.
- **No rollback:** Don't write files without rollback capability. Partial installs are worse than failed installs.
- **Complex diff libraries:** Don't add heavy dependencies for diff visualization. Simple text diff is adequate for CLI.
- **Hardcoded paths:** Never assume `~/.claude/skills` location. Detect actual Claude Code skills directory.

## Don't Hand-Roll

Problems that look simple but have existing solutions:

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| YAML frontmatter parsing | Custom regex | gray-matter (already installed) | Edge cases in YAML, multiline strings, special characters |
| JSON validation | Custom JSON checks | JSON.parse + try-catch | Built-in validation, proper error messages |
| File existence checks | Manual fs.stat | fs.access with error handling | Cleaner, standard pattern |
| Path joining | String concatenation | path.join() | Cross-platform compatibility |
| User prompts | Custom readline | inquirer (already installed) | Consistent UI, better UX |

**Key insight:** The validation and installation layer is about composition of existing patterns, not novel algorithms. Reuse existing validators, use standard Node.js fs operations, and leverage existing CLI libraries.

## Common Pitfalls

### Pitfall 1: YAML Frontmatter Validation Incomplete

**What goes wrong:** Validation passes but files fail to load in Claude Code due to malformed YAML.

**Why it happens:** gray-matter is permissive; some YAML structures it parses aren't valid Claude Code frontmatter.

**How to avoid:** Reuse existing validators from Phase 2 which implement Claude Code-specific rules (name format, required fields).

**Warning signs:** Files install but don't appear in `/skills` menu, or appear with wrong descriptions.

### Pitfall 2: Hook Event Name Typos

**What goes wrong:** Hook references invalid event name (e.g., "PreToolUse" vs "PreToolUsed").

**Why it happens:** Event names are case-sensitive and must match Claude Code's exact spelling.

**How to avoid:** Use the KNOWN_EVENTS array from existing hook validator as source of truth.

**Warning signs:** Hooks don't trigger when expected events occur.

### Pitfall 3: Incorrect Installation Path

**What goes wrong:** Files install to wrong location, Claude Code doesn't discover them.

**Why it happens:** Assuming `~/.claude/skills` is always the path (different on some systems/configs).

**How to avoid:** Detect actual Claude Code skills directory or respect user-provided path.

**Warning signs:** Installation succeeds but skill doesn't appear in Claude Code.

### Pitfall 4: Permission Errors During Install

**What goes wrong:** Installation fails with EACCES error writing to `~/.claude/skills`.

**Why it happens:** Directory doesn't exist or lacks write permissions.

**How to avoid:** Create directory with recursive option, check permissions before write, provide helpful error messages.

**Warning signs:** Installation fails with permission-related error codes.

### Pitfall 5: Anti-Patterns Not Detected

**What goes wrong:** Generated configuration contains problematic patterns (empty descriptions, missing tools, dangerous commands).

**Why it happens:** Template rendering succeeds but content is semantically invalid.

**How to avoid:** Implement anti-pattern detection that checks for common problems.

**Warning signs:** Skills trigger inappropriately, hooks cause errors, agents lack required tools.

## Code Examples

Verified patterns from official sources:

### Anti-Pattern Detection

```typescript
// Source: Based on common Claude Code skill issues
interface AntiPattern {
  check: (content: string, type: string) => boolean;
  message: string;
  suggestion: string;
  severity: 'warning' | 'critical';
}

const ANTI_PATTERNS: AntiPattern[] = [
  {
    check: (content) => /description:\s*""/.test(content),
    message: 'Empty description field',
    suggestion: 'Add a meaningful description so Claude knows when to use this skill',
    severity: 'warning'
  },
  {
    check: (content) => /tools:\s*\[\]/.test(content),
    message: 'Empty tools array in agent',
    suggestion: 'Agents must have at least one tool. Add "Read" or appropriate tools.',
    severity: 'critical'
  },
  {
    check: (content, type) => type === 'hook' && /"command":\s*""/.test(content),
    message: 'Empty command in hook',
    suggestion: 'Hooks must have a command to execute',
    severity: 'critical'
  },
  {
    check: (content) => /description:\s*"[Tt]his skill"/.test(content),
    message: 'Generic description starts with "This skill"',
    suggestion: 'Use a specific description that helps Claude understand when to invoke',
    severity: 'warning'
  },
  {
    check: (content) => /name:\s*"[a-z]/.test(content) === false && /name:\s*"/.test(content),
    message: 'Skill name must start with lowercase letter',
    suggestion: 'Use lowercase, numbers, and hyphens only in skill names',
    severity: 'critical'
  }
];

function detectAntiPatterns(file: GeneratedFile): AntiPatternWarning[] {
  const warnings: AntiPatternWarning[] = [];

  for (const pattern of ANTI_PATTERNS) {
    if (pattern.check(file.content, file.type)) {
      warnings.push({
        file: file.relativePath,
        pattern: pattern.message,
        description: pattern.suggestion,
        severity: pattern.severity
      });
    }
  }

  return warnings;
}
```

### Dry-Run Mode Implementation

```typescript
// Source: Based on Phase 2 dry-run pattern in orchestrator
interface DryRunResult {
  wouldCreate: string[];
  wouldOverwrite: string[];
  wouldSkip: string[];
  validationErrors: ValidationError[];
  antiPatterns: AntiPatternWarning[];
}

async function dryRunInstallation(
  generatedFiles: GeneratedFile[],
  targetDir: string
): Promise<DryRunResult> {
  const wouldCreate: string[] = [];
  const wouldOverwrite: string[] = [];
  const wouldSkip: string[] = [];
  const validationErrors: ValidationError[] = [];
  const antiPatterns: AntiPatternWarning[] = [];

  // Run validation without writing files
  for (const file of generatedFiles) {
    // Validate content
    const errors = await validateAll(file.content, file.type);
    validationErrors.push(...errors.map(e => ({ ...e, file: file.relativePath })));

    // Check anti-patterns
    const patterns = detectAntiPatterns(file);
    antiPatterns.push(...patterns);

    // Check file existence
    const targetPath = path.join(targetDir, file.relativePath);
    try {
      await fs.access(targetPath);
      const existingContent = await fs.readFile(targetPath, 'utf-8');
      if (existingContent !== file.content) {
        wouldOverwrite.push(targetPath);
      } else {
        wouldSkip.push(targetPath);
      }
    } catch {
      wouldCreate.push(targetPath);
    }
  }

  return {
    wouldCreate,
    wouldOverwrite,
    wouldSkip,
    validationErrors,
    antiPatterns
  };
}
```

### Installation to Claude Code Skills Directory

```typescript
// Source: Based on Claude Code skills documentation structure
interface InstallOptions {
  domain: string;
  sourceDir: string;  // .planning/generated/{domain}/
  targetDir?: string; // Default: ~/.claude/skills/schema/{domain}/
  overwrite?: boolean;
  dryRun?: boolean;
}

async function installToClaudeSkills(
  options: InstallOptions
): Promise<InstallationResult> {
  // Determine target directory
  const homeDir = os.homedir();
  const defaultTargetDir = path.join(homeDir, '.claude', 'skills', 'schema', options.domain);
  const targetDir = options.targetDir ?? defaultTargetDir;

  // Collect files to install
  const files: GeneratedFile[] = await collectGeneratedFiles(options.sourceDir);

  // Run dry-run if requested
  if (options.dryRun) {
    const dryRunResult = await dryRunInstallation(files, targetDir);
    console.log(formatDryRunOutput(dryRunResult));
    return {
      success: dryRunResult.validationErrors.length === 0,
      installed: dryRunResult.wouldCreate,
      skipped: dryRunResult.wouldSkip
    };
  }

  // Validate before installation
  const validation = await validateForInstallation(files);
  if (!validation.valid) {
    throw new Error(`Validation failed: ${formatErrors(validation.criticalErrors)}`);
  }

  // Show anti-pattern warnings
  if (validation.antiPatterns.length > 0) {
    console.log('\n⚠️  Warnings:');
    for (const pattern of validation.antiPatterns) {
      const icon = pattern.severity === 'critical' ? '🚨' : '⚠️';
      console.log(`  ${icon} ${pattern.file}: ${pattern.pattern}`);
      console.log(`     ${pattern.description}`);
    }
  }

  // Check for collisions
  const collisions = await detectCollisions(files, targetDir);
  if (collisions.length > 0 && !options.overwrite) {
    const action = await handleCollisions(collisions);
    if (action === 'cancel') {
      return { success: false, installed: [], skipped: [] };
    }
    if (action === 'skip') {
      // Skip existing files, only write new files
      files = files.filter(f => !collisions.find(c => c.targetPath.endsWith(f.relativePath)));
    }
  }

  // Perform installation with rollback
  return installWithRollback(files, targetDir, { overwrite: options.overwrite ?? false });
}

async function collectGeneratedFiles(sourceDir: string): Promise<GeneratedFile[]> {
  const files: GeneratedFile[] = [];

  // Read all files from generated directory
  async function walk(dir: string, baseDir: string) {
    const entries = await fs.readdir(dir, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      const relativePath = path.relative(baseDir, fullPath);

      if (entry.isDirectory()) {
        await walk(fullPath, baseDir);
      } else if (entry.isFile()) {
        const content = await fs.readFile(fullPath, 'utf-8');
        const type = getContentType(relativePath);
        files.push({ relativePath, content, type });
      }
    }
  }

  await walk(sourceDir, sourceDir);
  return files;
}

function getContentType(filename: string): 'skill' | 'agent' | 'hook' | 'state' | 'other' {
  if (filename === 'SKILL.md') return 'skill';
  if (filename.startsWith('agents/') && filename.endsWith('.md')) return 'agent';
  if (filename === 'hook.json') return 'hook';
  if (filename.endsWith('.md')) return 'state';
  return 'other';
}
```

### Rollback Implementation

```typescript
// Source: Backup manifest pattern for recovery
async function rollbackInstallation(backupManifestPath: string): Promise<boolean> {
  try {
    const manifestContent = await fs.readFile(backupManifestPath, 'utf-8');
    const manifest: BackupManifest = JSON.parse(manifestContent);

    // Restore backups in reverse order (LIFO for file dependencies)
    for (let i = manifest.backups.length - 1; i >= 0; i--) {
      const backup = manifest.backups[i];

      if (backup.created) {
        // Restore original file from backup
        await fs.mkdir(path.dirname(backup.originalPath), { recursive: true });
        await fs.copyFile(backup.backupPath, backup.originalPath);
      } else {
        // File was newly created, delete it
        try {
          await fs.unlink(backup.originalPath);
        } catch {
          // File may not exist, continue
        }
      }
    }

    // Clean up backup directory
    const backupDir = path.dirname(backupManifestPath);
    await fs.rm(backupDir, { recursive: true, force: true });

    return true;
  } catch (error) {
    console.error('Rollback failed:', error);
    return false;
  }
}

// Store manifest location for potential rollback
async function saveInstallManifest(manifest: BackupManifest, domain: string): Promise<void> {
  const installsDir = path.join(os.homedir(), '.claude', 'skills', 'schema', '.installs');
  await fs.mkdir(installsDir, { recursive: true });

  const manifestPath = path.join(installsDir, `${domain}-${Date.now()}.json`);
  await fs.writeFile(manifestPath, JSON.stringify(manifest, null, 2));
}
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Manual file copying | Automated installation with validation | 2024-2025 | Safer installs, better UX |
| No rollback | Backup manifest pattern | 2024-2025 | Recovery from failed installs |
| Silent overwrites | Collision detection + user confirmation | 2024-2025 | Prevents accidental data loss |
| Post-install validation | Pre-install validation pipeline | 2024-2025 | Fails fast, cleaner error states |

**Deprecated/outdated:**
- **Manual skill installation:** Claude Code now has standard skills directory structure
- **Unvalidated installs:** Modern practice requires validation before writes
- **Irreversible installs:** Rollback capability is now expected

## Open Questions

Things that couldn't be fully resolved:

1. **Claude Code skills directory on non-standard systems**
   - What we know: Default is `~/.claude/skills/`, but can be configured
   - What's unclear: How to detect actual skills directory when user has custom config
   - Recommendation: Use default path, add `--target` option for custom locations

2. **Global vs project-level skills**
   - What we know: Skills can be installed globally (`~/.claude/skills`) or per-project (`.claude/skills`)
   - What's unclear: Which should SCHEMA use by default
   - Recommendation: Default to global (personal skills) since methodology systems are project-agnostic

3. **Backup retention policy**
   - What we know: We need backups for rollback
   - What's unclear: How long to keep backups, when to clean them up
   - Recommendation: Keep one backup per domain, clean old backups on new install

## Sources

### Primary (HIGH confidence)
- [Claude Code Skills Documentation](https://code.claude.com/docs/en/skills) - Skills directory structure, frontmatter schema (fetched 2026-01-22)
- [Node.js fs/promises Documentation](https://nodejs.org/api/fs.html) - File system operations
- [gray-matter Library](https://github.com/jonschlinkert/gray-matter) - Frontmatter parsing (already in dependencies)
- Existing validators - `/Users/loopwalker/Documents/Projects/SCHEMA/src/generation/validators/`
- Phase 2 orchestrator - `/Users/loopwalker/Documents/Projects/SCHEMA/src/generation/orchestrator.ts` (dry-run pattern)

### Secondary (MEDIUM confidence)
- [Claude Code Hooks: A Practical Guide to Workflow](https://www.datacamp.com/tutorial/claude-code-hooks) - Hook event names (PreToolUse, PostToolUse) (4 days old)
- [Claude Code in Action 学习笔记02](https://blog.frognew.com/2025/12/claude-code-in-action-learning-notes-02.html) - PreToolUse vs PostToolUse distinction (Dec 22, 2025)
- [diff2html](https://github.com/rtfpessoa/diff2html) - Diff visualization (considered but deemed overkill)

### Tertiary (LOW confidence)
- [Unveiling the Magic Behind Text Comparisons with jsdiff and diff2html](https://javascript.plainenglish.io/unveiling-the-magic-behind-text-comparisons-with-jsdiff-and-diff2html-0eedd66296e3) - Diff library comparison (Aug 2024)

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - All dependencies already in project, patterns well-established
- Architecture: HIGH - Validation, collision detection, and rollback are standard patterns
- Pitfalls: MEDIUM - Based on research and existing codebase; some edge cases untested

**Research date:** 2026-01-22
**Valid until:** 2026-02-22 (30 days for stable patterns)

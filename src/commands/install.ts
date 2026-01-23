/**
 * Install Command
 *
 * CLI command for installing generated methodology files to Claude Code skills directory.
 * Supports dry-run mode for previewing changes before writing.
 */

import type {
  GeneratedFile,
  GeneratedFileType,
  AntiPatternWarning,
  CollisionGroups,
} from '../installation/types.js';
import {
  detectAllAntiPatterns,
  groupWarningsBySeverity,
  detectAndGroupCollisions,
  generateAndFormatDiff,
} from '../installation/index.js';
import {
  installFiles,
  type InstallationResult,
} from '../installation/installer.js';
import { resolveInstallPath } from '../installation/paths.js';
import { domainModelExists, loadDomainModel } from '../utils/fs.js';
import { generateMethodology } from '../generation/orchestrator.js';
import * as fs from 'node:fs/promises';
import * as path from 'node:path';

/**
 * Options for the install command
 */
export interface InstallCommandOptions {
  /** Preview changes without writing files */
  dryRun: boolean;
  /** Overwrite existing files without prompting */
  force: boolean;
  /** Custom target directory for installation */
  target?: string;
  /** Enable LLM-generated domain-specific content */
  useContent: boolean;
}

/**
 * Progress step for installation feedback
 */
interface InstallProgress {
  step: string;
  message: string;
}

/**
 * Result of the install command
 */
export interface InstallResult {
  /** Whether installation succeeded */
  success: boolean;
  /** Files that were installed */
  installed: string[];
  /** Files that were skipped */
  skipped: string[];
  /** Files that would be created (dry run) */
  wouldCreate: string[];
  /** Files that would be overwritten (dry run) */
  wouldOverwrite: string[];
  /** Error message if failed */
  error?: string;
  /** Validation warnings */
  warnings: string[];
  /** Critical anti-patterns detected */
  criticalPatterns: AntiPatternWarning[];
  /** Advisory anti-patterns detected */
  advisoryPatterns: AntiPatternWarning[];
  /** Collision information */
  collisions?: CollisionGroups;
  /** Target installation path */
  targetPath?: string;
}

/**
 * Get file type from path
 */
function getFileType(relativePath: string): GeneratedFileType {
  if (relativePath.endsWith('.md') && path.basename(relativePath) === 'SKILL.md') {
    return 'skill';
  }
  if (relativePath.includes('/agents/') && relativePath.endsWith('.md')) {
    return 'agent';
  }
  if (relativePath.includes('/hooks/') && relativePath.endsWith('.json')) {
    return 'hook';
  }
  if (relativePath.includes('/states/') && relativePath.endsWith('.md')) {
    return 'state';
  }
  return 'other';
}

/**
 * Convert generated file paths to GeneratedFile objects
 *
 * Reads the content of each generated file and creates
 * GeneratedFile objects for the installation system.
 */
async function convertToGeneratedFiles(
  filePaths: string[],
  outputDir: string
): Promise<GeneratedFile[]> {
  const files: GeneratedFile[] = [];

  for (const filePath of filePaths) {
    // Handle both absolute paths (from generation) and relative paths
    let absolutePath: string;
    let relativePath: string;

    if (path.isAbsolute(filePath)) {
      absolutePath = filePath;
      relativePath = path.relative(outputDir, filePath).replace(/\\/g, '/');
    } else {
      relativePath = filePath;
      absolutePath = path.resolve(outputDir, filePath);
    }

    try {
      const content = await fs.readFile(absolutePath, 'utf-8');
      files.push({
        relativePath,
        content,
        type: getFileType(relativePath),
      });
    } catch (error) {
      // Skip files that can't be read
      console.warn(`Warning: Could not read file ${filePath}, skipping`);
    }
  }

  return files;
}

/**
 * Validate that a domain model exists
 *
 * @param domain - Domain name to check
 * @param projectDir - Project directory
 * @returns Error message if invalid, null if valid
 */
export async function validateDomainExists(
  domain: string,
  projectDir: string
): Promise<string | null> {
  if (!domain || domain.trim() === '') {
    return 'Domain name is required. Usage: schema install <domain>';
  }

  const exists = await domainModelExists(domain, projectDir);
  if (!exists) {
    return `No interview found for '${domain}'. Run 'schema interview ${domain}' first.`;
  }

  return null;
}

/**
 * Load and validate the domain model
 *
 * @param domain - Domain name
 * @param projectDir - Project directory
 * @returns Domain model IR or throws error
 */
export async function loadAndValidateModel(
  domain: string,
  projectDir: string
) {
  try {
    return await loadDomainModel(domain, projectDir);
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(
        `Failed to load domain model: ${error.message}`
      );
    }
    throw new Error('Failed to load domain model: Unknown error');
  }
}

/**
 * Execute the install command
 *
 * @param domain - Domain name to install
 * @param options - Install command options
 * @param projectDir - Project directory
 * @returns Install result
 */
export async function install(
  domain: string,
  options: InstallCommandOptions,
  projectDir: string
): Promise<InstallResult> {
  const result: InstallResult = {
    success: false,
    installed: [],
    skipped: [],
    wouldCreate: [],
    wouldOverwrite: [],
    warnings: [],
    criticalPatterns: [],
    advisoryPatterns: [],
  };

  // Progress tracking
  const progress: InstallProgress[] = [];

  function reportProgress(step: string, message: string): void {
    progress.push({ step, message });
    console.log(`  ${message}`);
  }

  try {
    // Step 1: Validate domain exists
    reportProgress('validate', `Checking domain model for '${domain}'...`);
    const domainError = await validateDomainExists(domain, projectDir);
    if (domainError) {
      result.error = domainError;
      return result;
    }

    // Step 2: Load domain model
    reportProgress('load', 'Loading domain model...');
    await loadAndValidateModel(domain, projectDir);

    // Step 3: Generate methodology files
    reportProgress('generate', 'Generating methodology files...');
    const generationResult = await generateMethodology(domain, projectDir, {
      dryRun: false,
      useContent: options.useContent,
      onContentProgress: (msg) => reportProgress('content', msg),
    });

    // Check for generation errors
    if (generationResult.errors.length > 0) {
      result.error = `Generation failed with ${generationResult.errors.length} error(s):\n${
        generationResult.errors.map(e => `  - ${e.file}: ${e.message}`).join('\n')
      }`;
      return result;
    }

    if (generationResult.generated.length === 0) {
      result.error = 'No files were generated. Check your domain model.';
      return result;
    }

    // Step 4: Read generated files
    reportProgress('read', 'Reading generated files...');
    const sanitizedDomain = domain
      .toLowerCase()
      .replace(/\s+/g, '-')
      .replace(/[^a-z0-9-]/g, '');
    const generatedDir = path.join(
      projectDir,
      '.planning',
      'generated',
      sanitizedDomain
    );

    const generatedFiles = await convertToGeneratedFiles(
      generationResult.generated,
      generatedDir
    );

    if (generatedFiles.length === 0) {
      result.error = 'No readable files found in generation output.';
      return result;
    }

    // Step 5: Run anti-pattern validation
    reportProgress('validate', 'Running anti-pattern detection...');
    const allPatterns = detectAllAntiPatterns(generatedFiles);
    const { critical, advisory } = groupWarningsBySeverity(allPatterns);
    result.criticalPatterns = critical;
    result.advisoryPatterns = advisory;

    if (critical.length > 0 && !options.force) {
      result.error = `Validation found ${critical.length} critical error(s). Fix before installing or use --force to continue.`;
      return result;
    }

    // Step 6: Check collisions
    reportProgress('collision', 'Checking file collisions...');
    const targetPath = options.target ?? resolveInstallPath(domain, {
      global: true,
    });
    result.targetPath = targetPath;

    const collisions = await detectAndGroupCollisions(generatedFiles, targetPath);
    result.collisions = collisions;

    // Step 7: Execute installation or preview
    if (options.dryRun) {
      reportProgress('preview', 'Generating preview...');

      result.wouldCreate = collisions.safe.map(f => path.join(targetPath, f.relativePath));
      result.wouldOverwrite = collisions.differs.map(c => c.targetPath);
      result.skipped = collisions.identical.map(c => c.targetPath);
      result.success = true;

      return result;
    }

    // Check for collisions that require confirmation
    if (collisions.differs.length > 0 && !options.force) {
      result.error = `${collisions.differs.length} file(s) would be overwritten. Use --force to continue or --dry-run to preview.`;
      result.wouldOverwrite = collisions.differs.map(c => c.targetPath);
      return result;
    }

    // Step 8: Perform installation
    reportProgress('install', 'Installing files...');

    const installResult: InstallationResult = await installFiles({
      domain,
      files: generatedFiles,
      overwrite: options.force,
      global: !options.target,
      targetDir: options.target,
      onProgress: (msg) => reportProgress('install', msg),
    });

    if (!installResult.success) {
      result.error = `Installation failed: ${installResult.errors.join('; ')}`;
      return result;
    }

    result.success = true;
    result.installed = installResult.installed;
    result.skipped = installResult.skipped;

    return result;

  } catch (error) {
    result.error = error instanceof Error ? error.message : String(error);
    return result;
  }
}

/**
 * Format install result for CLI display
 *
 * @param result - Install result
 * @param domain - Domain name
 * @returns Formatted output string
 */
export function formatInstallResult(result: InstallResult, domain: string): string {
  const lines: string[] = [];

  if (result.success) {
    if (result.wouldCreate.length > 0 || result.wouldOverwrite.length > 0) {
      // Dry-run output
      lines.push(`\n${'='.repeat(60)}`);
      lines.push(`Installation preview for '${domain}'`);
      lines.push('='.repeat(60));

      if (result.targetPath) {
        lines.push(`\n  Target: ${result.targetPath}\n`);
      }

      if (result.wouldCreate.length > 0) {
        lines.push(`  Files to create (${result.wouldCreate.length}):`);
        for (const file of result.wouldCreate) {
          lines.push(`    + ${path.basename(file)}`);
        }
        lines.push('');
      }

      if (result.wouldOverwrite.length > 0) {
        lines.push(`  Files to overwrite (${result.wouldOverwrite.length}):`);
        for (const file of result.wouldOverwrite) {
          lines.push(`    ~ ${path.basename(file)}`);
        }
        lines.push('');
      }

      if (result.skipped.length > 0) {
        lines.push(`  Unchanged files (${result.skipped.length}):`);
        for (const file of result.skipped) {
          lines.push(`    = ${path.basename(file)}`);
        }
        lines.push('');
      }

      lines.push('  Dry-run complete. No files written.');
      lines.push('='.repeat(60) + '\n');
    } else if (result.installed.length > 0) {
      // Success output
      lines.push(`\n${'='.repeat(60)}`);
      lines.push(`Installation complete for '${domain}'`);
      lines.push('='.repeat(60));

      if (result.targetPath) {
        lines.push(`\n  Target: ${result.targetPath}\n`);
      }

      lines.push(`  Installed ${result.installed.length} file(s):`);
      for (const file of result.installed) {
        lines.push(`    ✓ ${path.basename(file)}`);
      }
      lines.push('');

      if (result.skipped.length > 0) {
        lines.push(`  Skipped ${result.skipped.length} unchanged file(s).`);
      }

      lines.push('='.repeat(60) + '\n');
    } else {
      lines.push('\nNo files needed to be installed.\n');
    }
  } else {
    lines.push(`\n${'='.repeat(60)}`);
    lines.push('Installation failed');
    lines.push('='.repeat(60) + '\n');

    if (result.error) {
      lines.push(`  ${result.error}\n`);
    }
  }

  // Show critical anti-patterns
  if (result.criticalPatterns.length > 0) {
    lines.push('  Critical errors:');
    for (const pattern of result.criticalPatterns) {
      lines.push(`    ❌ ${pattern.pattern}: ${pattern.description}`);
      lines.push(`       File: ${pattern.file}`);
      if (pattern.suggestion) {
        lines.push(`       Fix: ${pattern.suggestion}`);
      }
    }
    lines.push('');
  }

  // Show advisory warnings
  if (result.advisoryPatterns.length > 0) {
    lines.push(`  Warnings (${result.advisoryPatterns.length}):`);
    for (const pattern of result.advisoryPatterns) {
      lines.push(`    ⚠️  ${pattern.pattern}: ${pattern.description}`);
      lines.push(`       File: ${pattern.file}`);
      if (pattern.suggestion) {
        lines.push(`       Suggestion: ${pattern.suggestion}`);
      }
    }
    lines.push('');
  }

  if (result.warnings.length > 0) {
    lines.push('  Additional warnings:');
    for (const warning of result.warnings) {
      lines.push(`    ⚠️  ${warning}`);
    }
    lines.push('');
  }

  return lines.join('\n');
}

/**
 * Generate preview with diffs for files that would be changed
 *
 * @param result - Install result with collisions
 * @param generatedFiles - Generated file contents
 * @returns Formatted preview with diffs
 */
export async function formatPreviewWithDiffs(
  result: InstallResult,
  generatedFiles: GeneratedFile[]
): Promise<string> {
  const lines: string[] = [];

  if (!result.collisions) {
    return formatInstallResult(result, '');
  }

  const { differs } = result.collisions;

  if (differs.length === 0) {
    return formatInstallResult(result, '');
  }

  lines.push('\n  File changes:\n');

  for (const collision of differs) {
    const file = generatedFiles.find(
      f => collision.targetPath.endsWith(f.relativePath)
    );

    if (file && collision.existingContent) {
      const diff = generateAndFormatDiff(
        file.relativePath,
        collision.existingContent,
        file.content,
        { contextLines: 2, useColors: true }
      );

      lines.push(diff);
      lines.push('');
    }
  }

  return lines.join('\n');
}

/**
 * Get helpful error message for common installation errors
 *
 * @param errorCode - Error type identifier
 * @param context - Additional context (e.g., domain name)
 * @returns Helpful error message with suggestions
 */
export function getHelpfulErrorMessage(errorCode: string, context?: string): string {
  const messages: Record<string, string> = {
    'DOMAIN_NOT_FOUND': `No interview found for '${context}'. Run 'schema interview ${context}' first.`,
    'GENERATION_FAILED': `Generation failed. Check your IR file for errors.`,
    'VALIDATION_FAILED': `Validation found errors. Fix before installing.`,
    'COLLISION_DETECTED': `File collision detected. Use --force to continue or --dry-run to preview.`,
    'INSTALLATION_FAILED': `Installation failed. Backup restored.`,
    'CRITICAL_PATTERNS': `Critical anti-patterns detected. Fix or use --force to continue.`,
  };

  return messages[errorCode] || 'An unknown error occurred.';
}

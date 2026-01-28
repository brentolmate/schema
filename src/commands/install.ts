/**
 * Install Command Module
 *
 * CLI command for installing generated methodology files to Claude Code skills directory.
 * Supports dry-run mode for previewing changes before writing.
 *
 * Refactored for namespace structure with workflow-based command grouping.
 */

import { Command } from 'commander';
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
import { CliError, formatCliError, ErrorCategory } from '../cli/errors.js';
import { showHint, createHintContext } from '../cli/hints.js';
import chalk from 'chalk';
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
      console.warn(chalk.yellow(`Warning: Could not read file ${filePath}, skipping`));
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
      throw new CliError(
        `Failed to load domain model: ${error.message}`,
        ErrorCategory.VALIDATION,
        false,
        'Check the domain model file exists and is valid'
      );
    }
    throw new CliError(
      'Failed to load domain model: Unknown error',
      ErrorCategory.SYSTEM
    );
  }
}

/**
 * Install methodology files for a domain
 *
 * @param domain - Domain name to install
 * @param options - Install command options
 * @param projectDir - Project directory
 * @returns Install result
 */
export async function installDomain(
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
    reportProgress('validate', chalk.cyan(`Checking domain model for '${domain}'...`));
    const domainError = await validateDomainExists(domain, projectDir);
    if (domainError) {
      result.error = domainError;
      return result;
    }

    // Step 2: Load domain model
    reportProgress('load', chalk.cyan('Loading domain model...'));
    await loadAndValidateModel(domain, projectDir);

    // Step 3: Generate methodology files
    reportProgress('generate', chalk.cyan('Generating methodology files...'));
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
    reportProgress('read', chalk.cyan('Reading generated files...'));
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
    reportProgress('validate', chalk.cyan('Running anti-pattern detection...'));
    const allPatterns = detectAllAntiPatterns(generatedFiles);
    const { critical, advisory } = groupWarningsBySeverity(allPatterns);
    result.criticalPatterns = critical;
    result.advisoryPatterns = advisory;

    if (critical.length > 0 && !options.force) {
      result.error = `Validation found ${critical.length} critical error(s). Fix before installing or use --force to continue.`;
      return result;
    }

    // Step 6: Check collisions
    reportProgress('collision', chalk.cyan('Checking file collisions...'));
    const targetPath = options.target ?? resolveInstallPath(domain, {
      global: true,
    });
    result.targetPath = targetPath;

    const collisions = await detectAndGroupCollisions(generatedFiles, targetPath);
    result.collisions = collisions;

    // Step 7: Execute installation or preview
    if (options.dryRun) {
      reportProgress('preview', chalk.cyan('Generating preview...'));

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
    reportProgress('install', chalk.cyan('Installing files...'));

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
 * Preview installation changes without writing files
 *
 * @param domain - Domain name to preview
 * @param options - Install command options (dryRun will be set to true, force ignored)
 * @param projectDir - Project directory
 * @returns Install result with preview information
 */
export async function previewInstall(
  domain: string,
  options: Omit<InstallCommandOptions, 'dryRun' | 'force'> & { force?: boolean },
  projectDir: string
): Promise<InstallResult> {
  // Force is always false for preview (dry-run mode)
  return installDomain(domain, { ...options, dryRun: true, force: false }, projectDir);
}

/**
 * Backward compatibility alias for installDomain
 */
export { installDomain as install };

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
      lines.push(chalk.bold(`Installation preview for '${domain}'`));
      lines.push('='.repeat(60));

      if (result.targetPath) {
        lines.push(`\n  ${chalk.dim('Target:')} ${result.targetPath}\n`);
      }

      if (result.wouldCreate.length > 0) {
        lines.push(`  ${chalk.cyan('Files to create')} (${result.wouldCreate.length}):`);
        for (const file of result.wouldCreate) {
          lines.push(`    ${chalk.green('+')} ${path.basename(file)}`);
        }
        lines.push('');
      }

      if (result.wouldOverwrite.length > 0) {
        lines.push(`  ${chalk.yellow('Files to overwrite')} (${result.wouldOverwrite.length}):`);
        for (const file of result.wouldOverwrite) {
          lines.push(`    ${chalk.yellow('~')} ${path.basename(file)}`);
        }
        lines.push('');
      }

      if (result.skipped.length > 0) {
        lines.push(`  ${chalk.dim('Unchanged files')} (${result.skipped.length}):`);
        for (const file of result.skipped) {
          lines.push(`    ${chalk.dim('=')} ${path.basename(file)}`);
        }
        lines.push('');
      }

      lines.push(chalk.dim('  Dry-run complete. No files written.'));
      lines.push('='.repeat(60) + '\n');
    } else if (result.installed.length > 0) {
      // Success output
      lines.push(`\n${'='.repeat(60)}`);
      lines.push(chalk.bold(chalk.green(`Installation complete for '${domain}'`)));
      lines.push('='.repeat(60));

      if (result.targetPath) {
        lines.push(`\n  ${chalk.dim('Target:')} ${result.targetPath}\n`);
      }

      lines.push(`  ${chalk.green('Installed')} ${result.installed.length} file(s):`);
      for (const file of result.installed) {
        lines.push(`    ${chalk.green('✓')} ${path.basename(file)}`);
      }
      lines.push('');

      if (result.skipped.length > 0) {
        lines.push(`  ${chalk.dim(`Skipped ${result.skipped.length} unchanged file(s).`)}`);
      }

      lines.push('='.repeat(60) + '\n');
    } else {
      lines.push(chalk.dim('\nNo files needed to be installed.\n'));
    }
  } else {
    lines.push(`\n${'='.repeat(60)}`);
    lines.push(chalk.red('Installation failed'));
    lines.push('='.repeat(60) + '\n');

    if (result.error) {
      lines.push(`  ${chalk.red(result.error)}\n`);
    }
  }

  // Show critical anti-patterns
  if (result.criticalPatterns.length > 0) {
    lines.push(chalk.red('  Critical errors:'));
    for (const pattern of result.criticalPatterns) {
      lines.push(`    ${chalk.red('X')} ${pattern.pattern}: ${pattern.description}`);
      lines.push(`       ${chalk.dim('File:')} ${pattern.file}`);
      if (pattern.suggestion) {
        lines.push(`       ${chalk.dim('Fix:')} ${pattern.suggestion}`);
      }
    }
    lines.push('');
  }

  // Show advisory warnings
  if (result.advisoryPatterns.length > 0) {
    lines.push(chalk.yellow(`  Warnings (${result.advisoryPatterns.length}):`));
    for (const pattern of result.advisoryPatterns) {
      lines.push(`    ${chalk.yellow('⚠')} ${pattern.pattern}: ${pattern.description}`);
      lines.push(`       ${chalk.dim('File:')} ${pattern.file}`);
      if (pattern.suggestion) {
        lines.push(`       ${chalk.dim('Suggestion:')} ${pattern.suggestion}`);
      }
    }
    lines.push('');
  }

  if (result.warnings.length > 0) {
    lines.push('  Additional warnings:');
    for (const warning of result.warnings) {
      lines.push(`    ${chalk.yellow('⚠')} ${warning}`);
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

/**
 * Install command group for Commander.js
 */
export const installCmd = new Command('install')
  .description('Installation commands for methodology files');

// Default install command (installs methodology files)
installCmd
  .argument('<domain>', 'Domain name to install')
  .option('-d, --dry-run', 'Preview changes without writing files', false)
  .option('-f, --force', 'Overwrite existing files without prompting', false)
  .option('-t, --target <path>', 'Custom target directory for installation')
  .option('--use-content', 'Enable LLM-generated domain-specific content', false)
  .description('Install generated methodology to Claude Code skills directory')
  .action(async (domain: string, options: InstallCommandOptions) => {
    try {
      const result = await installDomain(domain, options, process.cwd());
      console.log(formatInstallResult(result, domain));

      if (result.success) {
        // Show hint after successful installation
        showHint(createHintContext('install', 'success', domain));
      } else {
        // Show hint based on error type
        if (result.collisions && result.collisions.differs.length > 0) {
          showHint(createHintContext('install', 'collision', domain));
        } else if (result.criticalPatterns.length > 0) {
          showHint(createHintContext('install', 'error', domain));
        }
        process.exit(1);
      }
    } catch (error) {
      if (error instanceof CliError) {
        console.error('\n' + formatCliError(error));
      } else if (error instanceof Error) {
        const cliError = new CliError(
          error.message,
          ErrorCategory.INSTALLATION,
          false,
          undefined,
          'During installation'
        );
        console.error('\n' + formatCliError(cliError));

        // Provide helpful suggestions for common errors
        if (error.message.includes('Domain model not found')) {
          console.error(chalk.dim('\nSuggestion: Run "schema interview ' + domain + '" to create a domain model first.'));
        } else if (error.message.includes('ANTHROPIC_API_KEY')) {
          console.error(chalk.dim('\nSuggestion: Set the ANTHROPIC_API_KEY environment variable:'));
          console.error(chalk.dim('   export ANTHROPIC_API_KEY=your_key_here'));
        } else if (error.message.includes('EACCES') || error.message.includes('permission')) {
          console.error(chalk.dim('\nSuggestion: Check file permissions for the Claude Code skills directory.'));
          console.error(chalk.dim('   Try running with sudo or install to a local directory with --target.'));
        } else if (error.message.includes('collision')) {
          console.error(chalk.dim('\nSuggestion: Run "schema install ' + domain + ' --dry-run" to see what would change.'));
          console.error(chalk.dim('   Use --force to overwrite existing files.'));
        }
      } else {
        console.error(chalk.red('\nAn unknown error occurred during installation.'));
      }
      process.exit(1);
    }
  });

// Preview subcommand (alias for dry-run)
installCmd
  .command('preview <domain>')
  .option('-t, --target <path>', 'Custom target directory for installation')
  .option('--use-content', 'Enable LLM-generated domain-specific content', false)
  .description('Preview installation changes without writing files')
  .action(async (domain: string, options: Omit<InstallCommandOptions, 'dryRun' | 'force'>) => {
    try {
      const result = await previewInstall(domain, options, process.cwd());
      console.log(formatInstallResult(result, domain));

      if (result.success) {
        // Show hint after preview
        showHint(createHintContext('install/preview', 'success', domain));
      } else {
        // Show hint based on error type
        if (result.collisions && result.collisions.differs.length > 0) {
          showHint(createHintContext('install/preview', 'collision', domain));
        }
        process.exit(1);
      }
    } catch (error) {
      if (error instanceof CliError) {
        console.error('\n' + formatCliError(error));
      } else if (error instanceof Error) {
        const cliError = new CliError(
          error.message,
          ErrorCategory.INSTALLATION,
          false,
          undefined,
          'During preview'
        );
        console.error('\n' + formatCliError(cliError));
      } else {
        console.error(chalk.red('\nAn unknown error occurred during preview.'));
      }
      process.exit(1);
    }
  });

// Make installCmd the default export
export default installCmd;

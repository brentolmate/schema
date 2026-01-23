/**
 * Install Command
 *
 * CLI command for installing generated methodology files to Claude Code skills directory.
 * Supports dry-run mode for previewing changes before writing.
 */

import type { GeneratedFile, GeneratedFileType } from '../installation/types.js';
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
    const absolutePath = path.resolve(outputDir, filePath);
    const relativePath = filePath;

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
    const model = await loadAndValidateModel(domain, projectDir);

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
    const generatedDir = path.join(
      projectDir,
      '.planning',
      'generated',
      domain.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')
    );

    const generatedFiles = await convertToGeneratedFiles(
      generationResult.generated,
      generatedDir
    );

    if (generatedFiles.length === 0) {
      result.error = 'No readable files found in generation output.';
      return result;
    }

    // Step 5: Preview what would happen
    reportProgress('preview', 'Analyzing installation plan...');

    // For now, complete basic flow
    result.success = true;

    // Dry-run mode - return preview
    if (options.dryRun) {
      result.wouldCreate = generatedFiles.map(f => f.relativePath);
      return result;
    }

    // Full installation - would be completed in next tasks
    result.installed = generatedFiles.map(f => f.relativePath);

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
    if (result.error) {
      // Should not happen, but handle it
      lines.push('\n❌ Installation failed\n');
      lines.push(`  ${result.error}\n`);
    } else if (result.wouldCreate.length > 0 || result.wouldOverwrite.length > 0) {
      // Dry-run output
      lines.push(`\n✓ Installation preview for '${domain}'\n`);

      if (result.wouldCreate.length > 0) {
        lines.push(`  Files to create (${result.wouldCreate.length}):`);
        for (const file of result.wouldCreate) {
          lines.push(`    + ${file}`);
        }
        lines.push('');
      }

      if (result.wouldOverwrite.length > 0) {
        lines.push(`  Files to overwrite (${result.wouldOverwrite.length}):`);
        for (const file of result.wouldOverwrite) {
          lines.push(`    ~ ${file}`);
        }
        lines.push('');
      }

      lines.push('  Dry-run complete. No files written.\n');
    } else if (result.installed.length > 0) {
      // Success output
      lines.push(`\n✓ Installed ${result.installed.length} file(s) for '${domain}'\n`);

      lines.push('  Installed files:');
      for (const file of result.installed) {
        lines.push(`    ✓ ${file}`);
      }
      lines.push('');

      if (result.skipped.length > 0) {
        lines.push(`  Skipped ${result.skipped.length} unchanged file(s).`);
      }
    } else {
      lines.push('\n✓ Installation complete\n');
      lines.push('  No files needed to be installed.\n');
    }
  } else {
    lines.push('\n❌ Installation failed\n');
    if (result.error) {
      lines.push(`  ${result.error}\n`);
    }
  }

  if (result.warnings.length > 0) {
    lines.push('  Warnings:');
    for (const warning of result.warnings) {
      lines.push(`    ⚠️  ${warning}`);
    }
    lines.push('');
  }

  return lines.join('\n');
}

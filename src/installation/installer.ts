/**
 * Core Installer
 *
 * Handles file installation with validation, backup, and rollback.
 * Coordinates collision detection, validation, and atomic writes.
 */

import * as fs from 'node:fs/promises';
import * as path from 'node:path';
import type { GeneratedFile } from './types.js';
import { detectAndGroupCollisions } from './collision-detector.js';
import { createBackup, restoreBackup, saveInstallManifest, type BackupManifest } from './backup-manager.js';
import { resolveInstallPath } from './paths.js';
import { validateAll } from '../generation/validators/index.js';

/**
 * Options for installation operations
 */
export interface InstallationOptions {
  /** Domain name for installation */
  domain: string;
  /** Files to install */
  files: GeneratedFile[];
  /** Overwrite existing files that differ (default: false) */
  overwrite?: boolean;
  /** Preview without making changes (default: false) */
  dryRun?: boolean;
  /** Install to global skills directory (default: true) */
  global?: boolean;
  /** Custom target directory override */
  targetDir?: string;
  /** Progress callback for status updates */
  onProgress?: (message: string) => void;
}

/**
 * Result of an installation operation
 */
export interface InstallationResult {
  /** Whether installation succeeded */
  success: boolean;
  /** Absolute paths of installed files */
  installed: string[];
  /** Paths skipped (identical content or user choice) */
  skipped: string[];
  /** Paths that would be created (dry run) */
  wouldCreate: string[];
  /** Paths that would be overwritten (dry run) */
  wouldOverwrite: string[];
  /** Backup manifest if backup was created */
  backupManifest?: BackupManifest;
  /** Any errors that occurred */
  errors: string[];
  /** Collision information for display */
  collisions: {
    differs: number;
    identical: number;
    safe: number;
  };
}

/**
 * Error thrown when installation fails
 */
export class InstallationError extends Error {
  constructor(
    message: string,
    public readonly result?: InstallationResult,
    public readonly cause?: unknown
  ) {
    super(message);
    this.name = 'InstallationError';
  }
}

/**
 * Progress reporter helper
 */
function reportProgress(options: InstallationOptions, message: string): void {
  options.onProgress?.(message);
}

/**
 * Validate all files before installation
 *
 * Runs validators for each file based on its type.
 * Throws if any critical validation errors are found.
 *
 * @param files - Files to validate
 * @param options - Installation options with progress callback
 * @throws InstallationError if validation fails
 */
async function validateFiles(files: GeneratedFile[], options: InstallationOptions): Promise<void> {
  reportProgress(options, 'Validating files...');

  const allErrors: string[] = [];

  for (const file of files) {
    // Determine validation type from file type
    let validationType: 'skill' | 'agent' | 'hook' | null = null;

    if (file.type === 'skill') {
      validationType = 'skill';
    } else if (file.type === 'agent') {
      validationType = 'agent';
    } else if (file.type === 'hook') {
      validationType = 'hook';
    } else {
      // For 'state' and 'other' types, skip validation
      continue;
    }

    if (validationType) {
      const result = await validateAll(file.content, validationType);
      if (!result.valid) {
        allErrors.push(
          `${file.relativePath}: ${result.errors.map((e) => e.message).join(', ')}`
        );
      }
    }
  }

  if (allErrors.length > 0) {
    throw new InstallationError(
      'Validation failed. Please fix the errors before installing.',
      undefined,
      allErrors.join('\n')
    );
  }
}

/**
 * Filter out identical files from installation list
 *
 * Removes files that already exist with identical content
 * (idempotent operation - no need to reinstall).
 *
 * @param files - Files to filter
 * @param identicalPaths - Paths that are identical to existing
 * @returns Filtered array of files to install
 */
function filterIdenticalFiles(
  files: GeneratedFile[],
  identicalPaths: Set<string>
): GeneratedFile[] {
  return files.filter((f) => !identicalPaths.has(f.relativePath));
}

/**
 * Install files to the target directory
 *
 * Main installation function that:
 * 1. Validates all files
 * 2. Checks for collisions
 * 3. Creates backup
 * 4. Installs files (with rollback on error)
 * 5. Saves install manifest
 *
 * @param options - Installation options
 * @returns Installation result with status and details
 *
 * @example
 * const result = await installFiles({
 *   domain: 'my-domain',
 *   files: generatedFiles,
 *   overwrite: true,
 * });
 * if (result.success) {
 *   console.log(`Installed ${result.installed.length} files`);
 * }
 */
export async function installFiles(options: InstallationOptions): Promise<InstallationResult> {
  const result: InstallationResult = {
    success: false,
    installed: [],
    skipped: [],
    wouldCreate: [],
    wouldOverwrite: [],
    errors: [],
    collisions: { differs: 0, identical: 0, safe: 0 },
  };

  let targetPath: string;
  let backupManifest: BackupManifest | undefined;

  try {
    // Resolve target path
    targetPath = options.targetDir ?? resolveInstallPath(options.domain, {
      global: options.global ?? true,
    });

    reportProgress(options, `Target directory: ${targetPath}`);

    // Step 1: Validate all files
    await validateFiles(options.files, options);

    // Step 2: Check collisions
    reportProgress(options, 'Checking for file collisions...');
    const groups = await detectAndGroupCollisions(options.files, targetPath);

    result.collisions = {
      differs: groups.differs.length,
      identical: groups.identical.length,
      safe: groups.safe.length,
    };

    // Handle collisions
    if (groups.differs.length > 0 && !options.overwrite) {
      const errorList = groups.differs.map((c) => `  - ${c.targetPath}`).join('\n');
      throw new InstallationError(
        `File collision detected. Use --overwrite to replace existing files:\n${errorList}`,
        { ...result, collisions: result.collisions }
      );
    }

    // Skip identical files (idempotent)
    const identicalPaths = new Set(groups.identical.map((c) => path.relative(targetPath, c.targetPath)));
    result.skipped = groups.identical.map((c) => c.targetPath);
    const filesToInstall = filterIdenticalFiles(options.files, identicalPaths);

    if (filesToInstall.length === 0) {
      reportProgress(options, 'All files are up to date. Nothing to install.');
      result.success = true;
      return result;
    }

    // Step 3: Create backup
    reportProgress(options, 'Creating backup...');
    backupManifest = await createBackup(filesToInstall, targetPath, options.domain);
    result.backupManifest = backupManifest;

    // Step 4: Install files
    reportProgress(options, `Installing ${filesToInstall.length} file(s)...`);

    for (const file of filesToInstall) {
      const targetFilePath = path.resolve(targetPath, file.relativePath);

      // Create parent directories if needed
      await fs.mkdir(path.dirname(targetFilePath), { recursive: true });

      // Write file
      await fs.writeFile(targetFilePath, file.content, 'utf-8');
      result.installed.push(targetFilePath);
    }

    result.success = true;
    reportProgress(options, `Successfully installed ${result.installed.length} file(s).`);

    // Save install manifest for recovery
    await saveInstallManifest(backupManifest, options.domain);

  } catch (error) {
    result.errors.push(error instanceof Error ? error.message : String(error));

    // Rollback on error
    if (backupManifest) {
      reportProgress(options, 'Installation failed. Rolling back...');
      const restored = await restoreBackup(backupManifest);
      if (!restored) {
        result.errors.push('Warning: Rollback may not have completed successfully.');
      }
    }

    throw new InstallationError(
      'Installation failed. Changes have been rolled back.',
      result,
      error
    );
  }

  return result;
}

/**
 * Preview installation without making changes
 *
 * Same validation as installFiles but returns what would happen
 * without actually writing any files.
 *
 * @param options - Installation options
 * @returns Installation result with preview information
 *
 * @example
 * const preview = await installFilesDryRun({ domain: 'my-domain', files });
 * console.log(`Would create: ${preview.wouldCreate.length}`);
 * console.log(`Would overwrite: ${preview.wouldOverwrite.length}`);
 */
export async function installFilesDryRun(
  options: InstallationOptions
): Promise<InstallationResult> {
  const result: InstallationResult = {
    success: true,
    installed: [],
    skipped: [],
    wouldCreate: [],
    wouldOverwrite: [],
    errors: [],
    collisions: { differs: 0, identical: 0, safe: 0 },
  };

  try {
    // Resolve target path
    const targetPath = options.targetDir ?? resolveInstallPath(options.domain, {
      global: options.global ?? true,
    });

    // Validate all files
    await validateFiles(options.files, options);

    // Check collisions
    const groups = await detectAndGroupCollisions(options.files, targetPath);

    result.collisions = {
      differs: groups.differs.length,
      identical: groups.identical.length,
      safe: groups.safe.length,
    };

    // Populate preview arrays
    for (const collision of groups.differs) {
      result.wouldOverwrite.push(collision.targetPath);
    }

    for (const safeFile of groups.safe) {
      result.wouldCreate.push(path.resolve(targetPath, safeFile.relativePath));
    }

    result.skipped = groups.identical.map((c) => c.targetPath);

  } catch (error) {
    result.success = false;
    result.errors.push(error instanceof Error ? error.message : String(error));
  }

  return result;
}

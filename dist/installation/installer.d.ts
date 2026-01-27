/**
 * Core Installer
 *
 * Handles file installation with validation, backup, and rollback.
 * Coordinates collision detection, validation, and atomic writes.
 */
import type { GeneratedFile } from './types.js';
import { type BackupManifest } from './backup-manager.js';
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
export declare class InstallationError extends Error {
    readonly result?: InstallationResult | undefined;
    readonly cause?: unknown | undefined;
    constructor(message: string, result?: InstallationResult | undefined, cause?: unknown | undefined);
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
export declare function installFiles(options: InstallationOptions): Promise<InstallationResult>;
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
export declare function installFilesDryRun(options: InstallationOptions): Promise<InstallationResult>;
//# sourceMappingURL=installer.d.ts.map
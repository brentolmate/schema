/**
 * Backup Manager
 *
 * Creates and restores backups before installation operations.
 * Enables rollback when installation fails or needs to be undone.
 */
import type { GeneratedFile } from './types.js';
/**
 * A single entry in the backup manifest
 */
export interface BackupEntry {
    /** Original path where the file was/is located */
    originalPath: string;
    /** Path where the backup is stored */
    backupPath: string;
    /** Whether the original file existed (true) or is new (false) */
    created: boolean;
}
/**
 * Backup manifest containing metadata and file entries
 */
export interface BackupManifest {
    /** ISO 8601 timestamp of when backup was created */
    timestamp: string;
    /** Target installation directory */
    installDir: string;
    /** Individual file backup entries */
    backups: BackupEntry[];
    /** Number of files in backup */
    fileCount: number;
    /** Domain name for this backup */
    domain: string;
}
/**
 * Error thrown when backup operation fails
 */
export declare class BackupError extends Error {
    readonly cause?: unknown | undefined;
    constructor(message: string, cause?: unknown | undefined);
}
/**
 * Create a backup of existing files before installation
 *
 * Creates a timestamped backup directory and copies any existing
 * files that would be overwritten. New files (that don't exist yet)
 * are tracked but not backed up.
 *
 * @param files - Files to be installed
 * @param targetDir - Target installation directory
 * @param domain - Domain name for the backup
 * @returns Backup manifest with all backup information
 *
 * @example
 * const manifest = await createBackup(generatedFiles, installPath, 'my-domain');
 * console.log(`Backed up ${manifest.fileCount} files`);
 */
export declare function createBackup(files: GeneratedFile[], targetDir: string, domain: string): Promise<BackupManifest>;
/**
 * Restore files from a backup manifest
 *
 * Processes backups in reverse order (LIFO) to handle dependencies correctly.
 * Existing files are restored from backup, new files are deleted.
 * Backup directory is cleaned up after successful restoration.
 *
 * @param manifest - Backup manifest from createBackup
 * @returns True if restoration succeeded, false otherwise
 *
 * @example
 * const success = await restoreBackup(manifest);
 * if (success) {
 *   console.log('Rollback complete');
 * }
 */
export declare function restoreBackup(manifest: BackupManifest): Promise<boolean>;
/**
 * Save an install manifest for recovery
 *
 * Stores the backup manifest in a central location for recovery
 * purposes, allowing rollback even after the process exits.
 *
 * @param manifest - Backup manifest to save
 * @param domain - Domain name for the manifest
 *
 * @example
 * await saveInstallManifest(manifest, 'my-domain');
 */
export declare function saveInstallManifest(manifest: BackupManifest, domain: string): Promise<void>;
/**
 * Find the latest backup manifest for a domain
 *
 * Searches the installs directory for the most recent backup
 * manifest for the given domain.
 *
 * @param domain - Domain name to search for
 * @returns Latest backup manifest or null if none found
 *
 * @example
 * const manifest = await findLatestBackup('my-domain');
 * if (manifest) {
 *   await restoreBackup(manifest);
 * }
 */
export declare function findLatestBackup(domain: string): Promise<BackupManifest | null>;
/**
 * List all backup manifests for a domain
 *
 * Returns all backup manifests for the given domain,
 * sorted from newest to oldest.
 *
 * @param domain - Domain name to search for
 * @returns Array of backup manifests
 *
 * @example
 * const backups = await listBackups('my-domain');
 * console.log(`Found ${backups.length} backups`);
 */
export declare function listBackups(domain: string): Promise<BackupManifest[]>;
//# sourceMappingURL=backup-manager.d.ts.map
/**
 * Backup Manager
 *
 * Creates and restores backups before installation operations.
 * Enables rollback when installation fails or needs to be undone.
 */

import * as fs from 'node:fs/promises';
import * as os from 'node:os';
import * as path from 'node:path';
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
export class BackupError extends Error {
  constructor(message: string, public readonly cause?: unknown) {
    super(message);
    this.name = 'BackupError';
  }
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
export async function createBackup(
  files: GeneratedFile[],
  targetDir: string,
  domain: string
): Promise<BackupManifest> {
  const timestamp = new Date().toISOString();
  const timestampId = Date.now().toString();
  const backupDir = path.join(targetDir, '.backup', timestampId);

  // Create backup directory
  await fs.mkdir(backupDir, { recursive: true });

  const backups: BackupEntry[] = [];

  for (const file of files) {
    const targetPath = path.resolve(targetDir, file.relativePath);
    const backupPath = path.resolve(backupDir, file.relativePath);

    // Check if file exists
    let fileExists = false;
    try {
      await fs.access(targetPath);
      fileExists = true;
    } catch {
      // File doesn't exist, will be created during install
      backups.push({
        originalPath: targetPath,
        backupPath,
        created: false,
      });
      continue;
    }

    if (fileExists) {
      // Create parent directory for backup
      await fs.mkdir(path.dirname(backupPath), { recursive: true });
      // Copy existing file to backup
      await fs.copyFile(targetPath, backupPath);
      backups.push({
        originalPath: targetPath,
        backupPath,
        created: true,
      });
    }
  }

  const manifest: BackupManifest = {
    timestamp,
    installDir: targetDir,
    backups,
    fileCount: backups.filter((b) => b.created).length,
    domain,
  };

  // Write manifest to backup directory
  const manifestPath = path.join(backupDir, 'manifest.json');
  await fs.writeFile(manifestPath, JSON.stringify(manifest, null, 2), 'utf-8');

  return manifest;
}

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
export async function restoreBackup(manifest: BackupManifest): Promise<boolean> {
  try {
    // Process in reverse order for LIFO dependency handling
    for (let i = manifest.backups.length - 1; i >= 0; i--) {
      const entry = manifest.backups[i];

      if (entry.created) {
        // File existed before: restore from backup
        await fs.mkdir(path.dirname(entry.originalPath), { recursive: true });
        await fs.copyFile(entry.backupPath, entry.originalPath);
      } else {
        // File was new: delete it if it was created
        try {
          await fs.unlink(entry.originalPath);
        } catch (error) {
          // Ignore ENOENT (file doesn't exist)
          if ((error as NodeJS.ErrnoException).code !== 'ENOENT') {
            throw error;
          }
        }
      }
    }

    // Clean up backup directory after successful restore
    const backupDir = path.dirname(manifest.backups[0]?.backupPath ?? manifest.installDir);
    await fs.rm(backupDir, { recursive: true, force: true });

    return true;
  } catch (error) {
    console.error('Failed to restore backup:', error);
    return false;
  }
}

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
export async function saveInstallManifest(manifest: BackupManifest, domain: string): Promise<void> {
  const installsDir = path.join(os.homedir(), '.claude', 'skills', 'schema', '.installs');
  await fs.mkdir(installsDir, { recursive: true });

  const timestampId = Date.now().toString();
  const manifestPath = path.join(installsDir, `${domain}-${timestampId}.json`);
  await fs.writeFile(manifestPath, JSON.stringify(manifest, null, 2), 'utf-8');
}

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
export async function findLatestBackup(domain: string): Promise<BackupManifest | null> {
  const installsDir = path.join(os.homedir(), '.claude', 'skills', 'schema', '.installs');

  try {
    await fs.access(installsDir);
  } catch {
    // Directory doesn't exist
    return null;
  }

  const files = await fs.readdir(installsDir);
  const domainFiles = files.filter((f) => f.startsWith(`${domain}-`) && f.endsWith('.json'));

  if (domainFiles.length === 0) {
    return null;
  }

  // Sort by timestamp (embedded in filename)
  domainFiles.sort().reverse();
  const latestFile = domainFiles[0];
  const manifestPath = path.join(installsDir, latestFile);

  const content = await fs.readFile(manifestPath, 'utf-8');
  return JSON.parse(content) as BackupManifest;
}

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
export async function listBackups(domain: string): Promise<BackupManifest[]> {
  const installsDir = path.join(os.homedir(), '.claude', 'skills', 'schema', '.installs');

  try {
    await fs.access(installsDir);
  } catch {
    return [];
  }

  const files = await fs.readdir(installsDir);
  const domainFiles = files.filter((f) => f.startsWith(`${domain}-`) && f.endsWith('.json'));

  if (domainFiles.length === 0) {
    return [];
  }

  const manifests: BackupManifest[] = [];
  for (const file of domainFiles) {
    const manifestPath = path.join(installsDir, file);
    try {
      const content = await fs.readFile(manifestPath, 'utf-8');
      manifests.push(JSON.parse(content) as BackupManifest);
    } catch {
      // Skip corrupted manifests
      continue;
    }
  }

  // Sort by timestamp, newest first
  manifests.sort((a, b) => b.timestamp.localeCompare(a.timestamp));

  return manifests;
}

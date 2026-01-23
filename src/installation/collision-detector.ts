/**
 * Collision Detector
 *
 * Detects file collisions before installation using SHA256 hash comparison.
 * Identifies potential overwrites and idempotent operations.
 */

import * as crypto from 'node:crypto';
import * as fs from 'node:fs/promises';
import * as path from 'node:path';
import type {
  GeneratedFile,
  CollisionInfo,
  CollisionGroups,
} from './types.js';

/**
 * Compute SHA256 hash of content
 *
 * @param content - Content to hash
 * @returns Hexadecimal SHA256 hash
 */
export function computeHash(content: string): string {
  return crypto.createHash('sha256').update(content, 'utf-8').digest('hex');
}

/**
 * Check if a file exists at the given path
 *
 * @param filePath - Absolute path to check
 * @returns True if file exists, false otherwise
 */
async function fileExists(filePath: string): Promise<boolean> {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

/**
 * Detect file collisions for a list of generated files
 *
 * For each file, constructs the target path and checks if a file
 * already exists. Uses SHA256 hash comparison to determine if
 * content is identical (idempotent) or different (potential overwrite).
 *
 * @param files - Array of generated files to check
 * @param targetDir - Target directory for installation
 * @returns Array of collision information for existing files
 *
 * @example
 * const collisions = await detectCollisions(generatedFiles, '/home/user/.claude/skills');
 * const wouldOverwrite = collisions.filter(c => c.differs);
 */
export async function detectCollisions(
  files: GeneratedFile[],
  targetDir: string
): Promise<CollisionInfo[]> {
  const collisions: CollisionInfo[] = [];

  for (const file of files) {
    const targetPath = path.resolve(targetDir, file.relativePath);

    const exists = await fileExists(targetPath);
    if (!exists) {
      continue; // No collision if file doesn't exist
    }

    // Read existing content
    let existingContent: string;
    try {
      existingContent = await fs.readFile(targetPath, 'utf-8');
    } catch (error) {
      // If we can't read the file, treat as a collision
      collisions.push({
        targetPath,
        newContent: file.content,
        differs: true,
        identical: false,
        newHash: computeHash(file.content),
      });
      continue;
    }

    // Compare hashes
    const existingHash = computeHash(existingContent);
    const newHash = computeHash(file.content);
    const hashesMatch = existingHash === newHash;

    collisions.push({
      targetPath,
      existingContent,
      newContent: file.content,
      differs: !hashesMatch,
      identical: hashesMatch,
      existingHash,
      newHash,
    });
  }

  return collisions;
}

/**
 * Group collisions by their type
 *
 * @param collisions - Array of collision information
 * @param allFiles - Original array of all generated files
 * @param targetDir - Target directory for installation
 * @returns Object with differs, identical, and safe arrays
 *
 * @example
 * const groups = await groupCollisions(collisions, generatedFiles, targetDir);
 * console.log(`Would overwrite: ${groups.differs.length}`);
 * console.log(`Idempotent: ${groups.identical.length}`);
 * console.log(`Safe to create: ${groups.safe.length}`);
 */
export async function groupCollisions(
  collisions: CollisionInfo[],
  allFiles: GeneratedFile[],
  targetDir: string
): Promise<CollisionGroups> {
  // Get paths of all colliding files
  const collidingPaths = new Set(
    collisions.map((c) => path.relative(targetDir, c.targetPath))
  );

  // Separate collisions by type
  const differs = collisions.filter((c) => c.differs);
  const identical = collisions.filter((c) => c.identical);

  // Safe files are those not in colliding paths
  const safe = allFiles.filter(
    (f) => !collidingPaths.has(f.relativePath)
  );

  return {
    differs,
    identical,
    safe,
  };
}

/**
 * Detect and group collisions in one operation
 *
 * Convenience function that combines detectCollisions and groupCollisions.
 *
 * @param files - Array of generated files to check
 * @param targetDir - Target directory for installation
 * @returns Object with differs, identical, and safe arrays
 *
 * @example
 * const result = await detectAndGroupCollisions(generatedFiles, '/home/user/.claude/skills');
 * if (result.differs.length > 0) {
 *   console.warn('Warning: This will overwrite existing files!');
 * }
 */
export async function detectAndGroupCollisions(
  files: GeneratedFile[],
  targetDir: string
): Promise<CollisionGroups> {
  const collisions = await detectCollisions(files, targetDir);
  return groupCollisions(collisions, files, targetDir);
}

/**
 * Create a summary of collisions for display
 *
 * @param groups - Collision groups from detectAndGroupCollisions
 * @returns Formatted string summary
 *
 * @example
 * const summary = summarizeCollisions(groups);
 * console.log(summary);
 */
export function summarizeCollisions(groups: CollisionGroups): string {
  const lines: string[] = [];

  if (groups.differs.length > 0) {
    lines.push(`\nWould overwrite ${groups.differs.length} file(s):`);
    for (const collision of groups.differs) {
      lines.push(`  - ${collision.targetPath}`);
    }
  }

  if (groups.identical.length > 0) {
    lines.push(`\n${groups.identical.length} file(s) unchanged (idempotent):`);
    for (const collision of groups.identical) {
      lines.push(`  - ${collision.targetPath}`);
    }
  }

  if (groups.safe.length > 0) {
    lines.push(`\n${groups.safe.length} new file(s) to create.`);
  }

  return lines.join('\n');
}

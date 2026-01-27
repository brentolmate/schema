/**
 * Collision Detector
 *
 * Detects file collisions before installation using SHA256 hash comparison.
 * Identifies potential overwrites and idempotent operations.
 */
import type { GeneratedFile, CollisionInfo, CollisionGroups } from './types.js';
/**
 * Compute SHA256 hash of content
 *
 * @param content - Content to hash
 * @returns Hexadecimal SHA256 hash
 */
export declare function computeHash(content: string): string;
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
export declare function detectCollisions(files: GeneratedFile[], targetDir: string): Promise<CollisionInfo[]>;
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
export declare function groupCollisions(collisions: CollisionInfo[], allFiles: GeneratedFile[], targetDir: string): Promise<CollisionGroups>;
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
export declare function detectAndGroupCollisions(files: GeneratedFile[], targetDir: string): Promise<CollisionGroups>;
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
export declare function summarizeCollisions(groups: CollisionGroups): string;
//# sourceMappingURL=collision-detector.d.ts.map
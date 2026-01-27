/**
 * Installation System Index
 *
 * Aggregates all validation, collision detection, and diff viewing modules.
 * Single entry point for installation safety operations.
 */
export type { GeneratedFile, GeneratedFileType, AntiPatternWarning, SeverityLevel, HashResult, CollisionInfo, CollisionGroups, DiffLine, DiffLineType, DiffResult, ValidationResult, ValidationError, } from './types.js';
export { TYPE_VALIDATION_ERROR } from './types.js';
export { detectAntiPatterns, detectAllAntiPatterns, groupWarningsBySeverity, } from './anti-patterns.js';
export { computeHash, detectCollisions, groupCollisions, detectAndGroupCollisions, summarizeCollisions, } from './collision-detector.js';
export { generateDiff, formatDiff, formatFileDiff, generateAndFormatDiff, summarizeDiff, type DiffOptions, } from './diff-viewer.js';
export { sanitizeDomainName, resolveSkillsDir, resolveInstallPath, resolveBackupPath, isPathSafe, } from './paths.js';
export { createBackup, restoreBackup, saveInstallManifest, findLatestBackup, listBackups, type BackupManifest, type BackupEntry, } from './backup-manager.js';
export { installFiles, installFilesDryRun, type InstallationOptions, type InstallationResult, } from './installer.js';
//# sourceMappingURL=index.d.ts.map
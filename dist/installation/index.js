/**
 * Installation System Index
 *
 * Aggregates all validation, collision detection, and diff viewing modules.
 * Single entry point for installation safety operations.
 */
export { TYPE_VALIDATION_ERROR } from './types.js';
// Re-export anti-pattern detector
export { detectAntiPatterns, detectAllAntiPatterns, groupWarningsBySeverity, } from './anti-patterns.js';
// Re-export collision detector
export { computeHash, detectCollisions, groupCollisions, detectAndGroupCollisions, summarizeCollisions, } from './collision-detector.js';
// Re-export diff viewer
export { generateDiff, formatDiff, formatFileDiff, generateAndFormatDiff, summarizeDiff, } from './diff-viewer.js';
// Re-export path resolver
export { sanitizeDomainName, resolveSkillsDir, resolveInstallPath, resolveBackupPath, isPathSafe, } from './paths.js';
// Re-export backup manager
export { createBackup, restoreBackup, saveInstallManifest, findLatestBackup, listBackups, } from './backup-manager.js';
// Re-export core installer
export { installFiles, installFilesDryRun, } from './installer.js';
//# sourceMappingURL=index.js.map
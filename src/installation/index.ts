/**
 * Installation System Index
 *
 * Aggregates all validation, collision detection, and diff viewing modules.
 * Single entry point for installation safety operations.
 */

// Re-export all types
export type {
  GeneratedFile,
  GeneratedFileType,
  AntiPatternWarning,
  SeverityLevel,
  HashResult,
  CollisionInfo,
  CollisionGroups,
  DiffLine,
  DiffLineType,
  DiffResult,
  ValidationResult,
  ValidationError,
} from './types.js';

export { TYPE_VALIDATION_ERROR } from './types.js';

// Re-export anti-pattern detector
export {
  detectAntiPatterns,
  detectAllAntiPatterns,
  groupWarningsBySeverity,
} from './anti-patterns.js';

// Re-export collision detector
export {
  computeHash,
  detectCollisions,
  groupCollisions,
  detectAndGroupCollisions,
  summarizeCollisions,
} from './collision-detector.js';

// Re-export diff viewer
export {
  generateDiff,
  formatDiff,
  formatFileDiff,
  generateAndFormatDiff,
  summarizeDiff,
  type DiffOptions,
} from './diff-viewer.js';

// Re-export path resolver
export {
  sanitizeDomainName,
  resolveSkillsDir,
  resolveInstallPath,
  resolveBackupPath,
  isPathSafe,
} from './paths.js';

// Re-export backup manager
export {
  createBackup,
  restoreBackup,
  saveInstallManifest,
  findLatestBackup,
  listBackups,
  type BackupManifest,
  type BackupEntry,
} from './backup-manager.js';

// Re-export core installer
export {
  installFiles,
  installFilesDryRun,
  type InstallationOptions,
  type InstallationResult,
} from './installer.js';

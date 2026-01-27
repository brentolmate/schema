/**
 * Installation System Type Definitions
 *
 * Shared types for validation, collision detection, and diff viewing.
 * Provides the foundation for safe installation operations.
 */
/**
 * File type classification for generated content
 */
export type GeneratedFileType = 'skill' | 'agent' | 'hook' | 'state' | 'other';
/**
 * A generated file ready for installation
 */
export interface GeneratedFile {
    /** Relative path from output directory */
    relativePath: string;
    /** File contents */
    content: string;
    /** Type of file for specialized validation */
    type: GeneratedFileType;
}
/**
 * Severity level for anti-pattern warnings
 */
export type SeverityLevel = 'warning' | 'critical';
/**
 * Anti-pattern warning detected during validation
 */
export interface AntiPatternWarning {
    /** Relative path of the file with the pattern */
    file: string;
    /** Description of the detected pattern */
    pattern: string;
    /** Explanation of why it's problematic */
    description: string;
    /** Severity level (critical blocks install, warning is advisory) */
    severity: SeverityLevel;
    /** Optional suggestion for fixing the pattern */
    suggestion?: string;
}
/**
 * Result of computing content hash for comparison
 */
export interface HashResult {
    /** SHA256 hash of the content */
    hash: string;
    /** Content that was hashed */
    content: string;
}
/**
 * File collision information
 */
export interface CollisionInfo {
    /** Absolute path where file would be written */
    targetPath: string;
    /** Current file content if exists */
    existingContent?: string;
    /** New content that would be written */
    newContent: string;
    /** Whether content differs from existing */
    differs: boolean;
    /** Whether content is identical to existing (idempotent) */
    identical: boolean;
    /** Hash of existing content (if exists) */
    existingHash?: string;
    /** Hash of new content */
    newHash: string;
}
/**
 * Grouped collision results
 */
export interface CollisionGroups {
    /** Files that would be overwritten with different content */
    differs: CollisionInfo[];
    /** Files that are identical (idempotent operation) */
    identical: CollisionInfo[];
    /** Files that don't exist (safe to create) */
    safe: GeneratedFile[];
}
/**
 * Diff line type
 */
export type DiffLineType = 'same' | 'added' | 'removed';
/**
 * A single line in a diff
 */
export interface DiffLine {
    /** Type of change for this line */
    type: DiffLineType;
    /** Line number in the original/new file */
    lineNumber: number;
    /** Line content */
    content: string;
}
/**
 * Result of generating a diff for a file
 */
export interface DiffResult {
    /** Relative path of the file */
    file: string;
    /** Array of diff lines */
    lines: DiffLine[];
}
/**
 * Extended validation result with anti-pattern detection
 */
export interface ValidationResult {
    /** Whether validation passed (no critical errors) */
    valid: boolean;
    /** Critical errors that block installation */
    criticalErrors: ValidationError[];
    /** Warnings that don't block installation */
    warnings: ValidationError[];
    /** Anti-pattern warnings detected */
    antiPatterns: AntiPatternWarning[];
}
/**
 * Validation error interface
 */
export interface ValidationError {
    /** Field or area that failed validation */
    field: string;
    /** Human-readable error message */
    message: string;
    /** Optional line number for source location */
    line?: number;
    /** Severity of the error */
    severity?: SeverityLevel;
}
/**
 * Export constant for error type checking
 */
export declare const TYPE_VALIDATION_ERROR: "ValidationError";
//# sourceMappingURL=types.d.ts.map
/**
 * Diff Viewer
 *
 * Generates unified diff format for previewing file changes.
 * Provides colored CLI output and plain text options.
 */
import type { DiffLine, DiffResult } from './types.js';
/**
 * Configuration for diff generation
 */
export interface DiffOptions {
    /** Number of context lines around changes (default: 3) */
    contextLines?: number;
    /** Use ANSI colors in output (default: true) */
    useColors?: boolean;
}
/**
 * Generate a unified diff between two contents
 *
 * Uses a simple line-by-line comparison algorithm. For more sophisticated
 * diffs, consider using a library like 'diff' or 'jsdiff', but this
 * implementation provides sufficient functionality for most cases.
 *
 * @param oldContent - Original content
 * @param newContent - New content
 * @param options - Diff generation options
 * @returns Array of diff lines
 *
 * @example
 * const diff = generateDiff(oldContent, newContent, { contextLines: 3 });
 */
export declare function generateDiff(oldContent: string, newContent: string, options?: DiffOptions): DiffLine[];
/**
 * Format diff lines for display
 *
 * @param lines - Diff lines to format
 * @param useColors - Whether to use ANSI colors (default: true)
 * @returns Formatted diff string
 *
 * @example
 * const diff = generateDiff(oldContent, newContent);
 * const formatted = formatDiff(diff.lines, true);
 * console.log(formatted);
 */
export declare function formatDiff(lines: DiffLine[], useColors?: boolean): string;
/**
 * Format a file diff result with header
 *
 * @param diffResult - Diff result to format
 * @param useColors - Whether to use ANSI colors (default: true)
 * @returns Formatted diff string with file header
 *
 * @example
 * const diff = generateDiff(oldContent, newContent);
 * const result: DiffResult = { file: 'SKILL.md', lines: diff };
 * const formatted = formatFileDiff(result);
 * console.log(formatted);
 */
export declare function formatFileDiff(diffResult: DiffResult, useColors?: boolean): string;
/**
 * Generate and format diff in one operation
 *
 * Convenience function that combines generateDiff and formatDiff.
 *
 * @param file - File path for display
 * @param oldContent - Original content
 * @param newContent - New content
 * @param options - Diff options
 * @returns Formatted diff string
 *
 * @example
 * const formatted = generateAndFormatDiff('SKILL.md', oldContent, newContent);
 * console.log(formatted);
 */
export declare function generateAndFormatDiff(file: string, oldContent: string, newContent: string, options?: DiffOptions): string;
/**
 * Create a summary of changes for display
 *
 * @param lines - Diff lines
 * @returns Summary string with change counts
 *
 * @example
 * const diff = generateDiff(oldContent, newContent);
 * const summary = summarizeDiff(diff);
 * console.log(summary); // "+5 lines, -3 lines"
 */
export declare function summarizeDiff(lines: DiffLine[]): string;
//# sourceMappingURL=diff-viewer.d.ts.map
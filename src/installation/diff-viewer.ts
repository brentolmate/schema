/**
 * Diff Viewer
 *
 * Generates unified diff format for previewing file changes.
 * Provides colored CLI output and plain text options.
 */

import type {
  DiffLine,
  DiffResult,
} from './types.js';

/**
 * ANSI color codes for terminal output
 */
const Colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  dim: '\x1b[2m',
  bold: '\x1b[1m',
} as const;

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
 * Default diff options
 */
const DEFAULT_OPTIONS: Required<DiffOptions> = {
  contextLines: 3,
  useColors: true,
};

/**
 * Split content into lines handling various line endings
 *
 * @param content - Content to split
 * @returns Array of lines
 */
function splitLines(content: string): string[] {
  return content.split(/\r?\n/);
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
export function generateDiff(
  oldContent: string,
  newContent: string,
  options: DiffOptions = {}
): DiffLine[] {
  const opts = { ...DEFAULT_OPTIONS, ...options };
  const oldLines = splitLines(oldContent);
  const newLines = splitLines(newContent);

  const result: DiffLine[] = [];
  let oldIndex = 0;
  let newIndex = 0;

  while (oldIndex < oldLines.length || newIndex < newLines.length) {
    const oldLine = oldLines[oldIndex];
    const newLine = newLines[newIndex];

    // Both lines exist and match
    if (oldLine !== undefined && newLine !== undefined && oldLine === newLine) {
      result.push({
        type: 'same',
        lineNumber: newIndex + 1,
        content: newLine,
      });
      oldIndex++;
      newIndex++;
      continue;
    }

    // Line only in new content (added)
    if (oldLine === undefined) {
      result.push({
        type: 'added',
        lineNumber: newIndex + 1,
        content: newLine!,
      });
      newIndex++;
      continue;
    }

    // Line only in old content (removed)
    if (newLine === undefined) {
      result.push({
        type: 'removed',
        lineNumber: oldIndex + 1,
        content: oldLine,
      });
      oldIndex++;
      continue;
    }

    // Lines differ - show removal then addition
    result.push({
      type: 'removed',
      lineNumber: oldIndex + 1,
      content: oldLine,
    });
    result.push({
      type: 'added',
      lineNumber: newIndex + 1,
      content: newLine,
    });
    oldIndex++;
    newIndex++;
  }

  // Apply context filtering to reduce noise
  return applyContext(result, opts.contextLines);
}

/**
 * Apply context filtering to diff results
 *
 * Keeps lines within contextLines of any change, and the first/last
 * few lines to provide frame of reference.
 *
 * @param lines - All diff lines
 * @param contextLines - Number of context lines to keep
 * @returns Filtered diff lines
 */
function applyContext(lines: DiffLine[], contextLines: number): DiffLine[] {
  if (contextLines < 0) {
    return lines;
  }

  // Find all changed line indices
  const changedIndices = new Set<number>();
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].type !== 'same') {
      // Mark context window around this change
      for (let j = Math.max(0, i - contextLines); j <= Math.min(lines.length - 1, i + contextLines); j++) {
        changedIndices.add(j);
      }
    }
  }

  // Also keep first and last few lines for context
  const headerContext = Math.min(3, lines.length);
  for (let i = 0; i < headerContext; i++) {
    changedIndices.add(i);
  }

  const footerContext = Math.min(3, lines.length);
  for (let i = 0; i < footerContext; i++) {
    changedIndices.add(lines.length - 1 - i);
  }

  // Filter to only lines in changed indices
  return lines.filter((_, i) => changedIndices.has(i));
}

/**
 * Format a single diff line for terminal output
 *
 * @param line - Diff line to format
 * @param useColors - Whether to use ANSI colors
 * @returns Formatted string
 */
function formatDiffLine(line: DiffLine, useColors: boolean): string {
  const prefixMap = {
    same: '  ',
    added: '+ ',
    removed: '- ',
  };

  const prefix = prefixMap[line.type];

  if (!useColors) {
    return `${prefix}${line.content}`;
  }

  switch (line.type) {
    case 'added':
      return `${Colors.green}${prefix}${line.content}${Colors.reset}`;
    case 'removed':
      return `${Colors.red}${prefix}${line.content}${Colors.reset}`;
    default:
      return `${Colors.dim}${prefix}${line.content}${Colors.reset}`;
  }
}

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
export function formatDiff(lines: DiffLine[], useColors: boolean = true): string {
  return lines.map((line) => formatDiffLine(line, useColors)).join('\n');
}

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
export function formatFileDiff(diffResult: DiffResult, useColors: boolean = true): string {
  const { file, lines } = diffResult;

  const header = useColors
    ? `${Colors.bold}${Colors.dim}--- ${file}${Colors.reset}`
    : `--- ${file}`;

  const diffContent = formatDiff(lines, useColors);

  return `${header}\n${diffContent}`;
}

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
export function generateAndFormatDiff(
  file: string,
  oldContent: string,
  newContent: string,
  options: DiffOptions = {}
): string {
  const lines = generateDiff(oldContent, newContent, options);
  const result: DiffResult = { file, lines };
  return formatFileDiff(result, options.useColors);
}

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
export function summarizeDiff(lines: DiffLine[]): string {
  const additions = lines.filter((l) => l.type === 'added').length;
  const removals = lines.filter((l) => l.type === 'removed').length;

  if (additions === 0 && removals === 0) {
    return 'No changes';
  }

  const parts: string[] = [];
  if (additions > 0) {
    parts.push(`+${additions} line${additions === 1 ? '' : 's'}`);
  }
  if (removals > 0) {
    parts.push(`-${removals} line${removals === 1 ? '' : 's'}`);
  }

  return parts.join(', ');
}

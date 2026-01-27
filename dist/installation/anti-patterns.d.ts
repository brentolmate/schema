/**
 * Anti-Pattern Detector
 *
 * Detects common configuration mistakes in generated files before installation.
 * Catches empty descriptions, generic content, and dangerous patterns.
 */
import type { GeneratedFile, AntiPatternWarning } from './types.js';
/**
 * Detect anti-patterns in a single generated file
 *
 * Runs all applicable pattern checkers against the file content
 * and returns an array of warnings for any detected patterns.
 *
 * @param file - The generated file to check
 * @returns Array of anti-pattern warnings
 *
 * @example
 * const warnings = detectAntiPatterns(generatedFile);
 * if (warnings.some(w => w.severity === 'critical')) {
 *   console.error('Critical anti-patterns detected!');
 * }
 */
export declare function detectAntiPatterns(file: GeneratedFile): AntiPatternWarning[];
/**
 * Detect anti-patterns across multiple generated files
 *
 * Maps over all files, runs pattern detection, and aggregates results.
 *
 * @param files - Array of generated files to check
 * @returns Array of all anti-pattern warnings found
 *
 * @example
 * const warnings = detectAllAntiPatterns(generatedFiles);
 * const critical = warnings.filter(w => w.severity === 'critical');
 * const advisory = warnings.filter(w => w.severity === 'warning');
 */
export declare function detectAllAntiPatterns(files: GeneratedFile[]): AntiPatternWarning[];
/**
 * Group anti-pattern warnings by severity
 *
 * @param warnings - Array of anti-pattern warnings
 * @returns Object with critical and warning arrays
 */
export declare function groupWarningsBySeverity(warnings: AntiPatternWarning[]): {
    critical: AntiPatternWarning[];
    advisory: AntiPatternWarning[];
};
//# sourceMappingURL=anti-patterns.d.ts.map
/**
 * Anti-Pattern Detector
 *
 * Detects common configuration mistakes in generated files before installation.
 * Catches empty descriptions, generic content, and dangerous patterns.
 */

import type {
  GeneratedFile,
  GeneratedFileType,
  AntiPatternWarning,
  SeverityLevel,
} from './types.js';

/**
 * Pattern checker definition
 */
interface PatternChecker {
  /** Pattern name/description */
  name: string;
  /** Explanation of why this is problematic */
  description: string;
  /** Severity level */
  severity: SeverityLevel;
  /** Optional fix suggestion */
  suggestion?: string;
  /** Check function - returns true if pattern detected */
  check: (file: GeneratedFile) => boolean;
  /** Applicable file types (undefined = all types) */
  applicableTypes?: GeneratedFileType[];
}

/**
 * Regex patterns for detecting anti-patterns
 */
const PATTERNS: PatternChecker[] = [
  {
    name: 'empty-description',
    description: 'Description field is empty',
    severity: 'warning',
    suggestion: 'Add a meaningful description explaining the purpose',
    check: (file) => /description:\s*["']{0,1}["']{0,1}/.test(file.content),
    applicableTypes: ['skill', 'agent'],
  },
  {
    name: 'short-description',
    description: 'Description is too short (< 10 characters)',
    severity: 'warning',
    suggestion: 'Expand the description to be more informative',
    check: (file) => {
      const match = file.content.match(/description:\s*["']([^"']+)["']/);
      if (!match) return false;
      return match[1].trim().length < 10;
    },
    applicableTypes: ['skill', 'agent'],
  },
  {
    name: 'generic-description',
    description: 'Description uses generic placeholder text',
    severity: 'warning',
    suggestion: 'Replace with domain-specific description',
    check: (file) => /description:\s*["'][Tt]his (skill|agent)/.test(file.content),
    applicableTypes: ['skill', 'agent'],
  },
  {
    name: 'empty-tools-array',
    description: 'Tools array is empty - agent needs tools',
    severity: 'critical',
    suggestion: 'Add at least one tool from: Read, Write, Edit, Grep, Glob, Bash, etc.',
    check: (file) => /tools:\s*\[\]/.test(file.content),
    applicableTypes: ['agent'],
  },
  {
    name: 'empty-commands-array',
    description: 'Commands array is empty - hook needs commands',
    severity: 'critical',
    suggestion: 'Add at least one command to execute',
    check: (file) => /"commands":\s*\[\]/.test(file.content) || /'commands':\s*\[\]/.test(file.content),
    applicableTypes: ['hook'],
  },
  {
    name: 'name-uppercase-start',
    description: 'Name starts with uppercase letter (should be lowercase)',
    severity: 'critical',
    suggestion: 'Start name with a lowercase letter (e.g., "mySkill" not "MySkill")',
    check: (file) => /name:\s*"[A-Z]/.test(file.content),
    applicableTypes: ['skill'],
  },
  {
    name: 'dangerous-command-rm',
    description: 'Hook contains dangerous rm -rf command',
    severity: 'critical',
    suggestion: 'Review and ensure destructive commands are intentional',
    check: (file) => /\brm\s+-rf\b/.test(file.content),
    applicableTypes: ['hook'],
  },
  {
    name: 'dangerous-command-del',
    description: 'Hook contains dangerous del command with recursive path',
    severity: 'critical',
    suggestion: 'Review and ensure destructive commands are intentional',
    check: (file) => /\bdel\s+\/[^\s]/.test(file.content),
    applicableTypes: ['hook'],
  },
  {
    name: 'empty-instructions',
    description: 'Instructions field is empty',
    severity: 'warning',
    suggestion: 'Add specific instructions for the agent',
    check: (file) => /instructions:\s*["']{0,1}["']{0,1}\s*$/.test(file.content),
    applicableTypes: ['agent'],
  },
  {
    name: 'missing-hooks-object',
    description: 'Hook file is missing the hooks object',
    severity: 'critical',
    suggestion: 'Add a "hooks" object with event definitions',
    check: (file) => !/"hooks":\s*\{/.test(file.content) && !/'hooks':\s*\{/.test(file.content),
    applicableTypes: ['hook'],
  },
];

/**
 * Check if a pattern is applicable to the given file type
 */
function isPatternApplicable(pattern: PatternChecker, fileType: GeneratedFileType): boolean {
  return pattern.applicableTypes === undefined || pattern.applicableTypes.includes(fileType);
}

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
export function detectAntiPatterns(file: GeneratedFile): AntiPatternWarning[] {
  const warnings: AntiPatternWarning[] = [];

  for (const pattern of PATTERNS) {
    // Skip if pattern is not applicable to this file type
    if (!isPatternApplicable(pattern, file.type)) {
      continue;
    }

    // Check if pattern is detected
    if (pattern.check(file)) {
      warnings.push({
        file: file.relativePath,
        pattern: pattern.name,
        description: pattern.description,
        severity: pattern.severity,
        suggestion: pattern.suggestion,
      });
    }
  }

  return warnings;
}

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
export function detectAllAntiPatterns(files: GeneratedFile[]): AntiPatternWarning[] {
  const allWarnings: AntiPatternWarning[] = [];

  for (const file of files) {
    const fileWarnings = detectAntiPatterns(file);
    allWarnings.push(...fileWarnings);
  }

  return allWarnings;
}

/**
 * Group anti-pattern warnings by severity
 *
 * @param warnings - Array of anti-pattern warnings
 * @returns Object with critical and warning arrays
 */
export function groupWarningsBySeverity(
  warnings: AntiPatternWarning[]
): { critical: AntiPatternWarning[]; advisory: AntiPatternWarning[] } {
  return {
    critical: warnings.filter((w) => w.severity === 'critical'),
    advisory: warnings.filter((w) => w.severity === 'warning'),
  };
}

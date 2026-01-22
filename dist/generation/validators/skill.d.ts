/**
 * Skill Frontmatter Validator
 *
 * Validates SKILL.md YAML frontmatter for Claude Code schema compliance.
 * Parses with gray-matter and checks required fields and formatting rules.
 */
import type { ValidationError } from './index.js';
/**
 * Skill-specific validation error fields
 */
export type SkillValidationErrorField = 'name' | 'description' | 'additionalContext' | 'frontmatter' | 'yaml';
/**
 * Extended validation error for skill validation
 */
export interface SkillValidationError extends ValidationError {
    field: SkillValidationErrorField;
}
/**
 * Parses YAML frontmatter from rendered content
 *
 * @param rendered - The rendered template content
 * @returns Parsed frontmatter data
 * @throws Error if YAML syntax is invalid
 */
export declare function parseYamlFrontmatter(rendered: string): Record<string, unknown>;
/**
 * Validates SKILL.md frontmatter for schema compliance
 *
 * Required fields:
 * - name (string): Skill identifier, lowercase letters/numbers/hyphens only, max 64 chars, starts with letter
 * - description (string): Human-readable skill description
 *
 * Optional fields:
 * - additionalContext (string): Additional context for the skill
 *
 * @param rendered - The rendered SKILL.md content
 * @returns Array of validation errors (empty if valid)
 *
 * @example
 * const errors = validateSkillFrontmatter(renderedContent);
 * if (errors.length > 0) {
 *   console.error('Validation failed:', errors);
 * }
 */
export declare function validateSkillFrontmatter(rendered: string): ValidationError[];
//# sourceMappingURL=skill.d.ts.map
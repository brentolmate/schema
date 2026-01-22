/**
 * Skill Frontmatter Validator
 *
 * Validates SKILL.md YAML frontmatter for Claude Code schema compliance.
 * Parses with gray-matter and checks required fields and formatting rules.
 */

import matter from 'gray-matter';
import type { ValidationError } from './index.js';

/**
 * Skill-specific validation error fields
 */
export type SkillValidationErrorField =
  | 'name'
  | 'description'
  | 'additionalContext'
  | 'frontmatter'
  | 'yaml';

/**
 * Extended validation error for skill validation
 */
export interface SkillValidationError extends ValidationError {
  field: SkillValidationErrorField;
}

/**
 * Creates a skill validation error
 */
function createError(
  field: SkillValidationErrorField,
  message: string,
  line?: number
): SkillValidationError {
  return { field, message, line };
}

/**
 * Parses YAML frontmatter from rendered content
 *
 * @param rendered - The rendered template content
 * @returns Parsed frontmatter data
 * @throws Error if YAML syntax is invalid
 */
export function parseYamlFrontmatter(rendered: string): Record<string, unknown> {
  try {
    const parsed = matter(rendered);
    return parsed.data as Record<string, unknown>;
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`YAML parsing failed: ${error.message}`);
    }
    throw new Error('YAML parsing failed: unknown error');
  }
}

/**
 * Validates skill name format according to Claude Code conventions
 *
 * Rules:
 * - Only lowercase letters, numbers, and hyphens allowed
 * - Maximum 64 characters
 * - Must start with a letter
 *
 * @param name - The skill name to validate
 * @returns Validation error if invalid, undefined if valid
 */
function validateNameFormat(name: unknown): SkillValidationError | undefined {
  if (typeof name !== 'string') {
    return createError('name', 'name must be a string');
  }

  if (name.length === 0) {
    return createError('name', 'name is required');
  }

  if (name.length > 64) {
    return createError('name', `name exceeds maximum length of 64 characters (got ${name.length})`);
  }

  if (!/^[a-z]/.test(name)) {
    return createError('name', 'name must start with a lowercase letter');
  }

  if (!/^[a-z0-9-]+$/.test(name)) {
    return createError(
      'name',
      'name can only contain lowercase letters, numbers, and hyphens'
    );
  }

  return undefined;
}

/**
 * Validates skill description field
 *
 * @param description - The description to validate
 * @returns Validation error if invalid, undefined if valid
 */
function validateDescription(
  description: unknown
): SkillValidationError | undefined {
  if (typeof description !== 'string') {
    return createError('description', 'description must be a string');
  }

  if (description.trim().length === 0) {
    return createError('description', 'description cannot be empty');
  }

  return undefined;
}

/**
 * Validates optional additionalContext field
 *
 * @param additionalContext - The additional context to validate
 * @returns Validation error if invalid, undefined if valid
 */
function validateAdditionalContext(
  additionalContext: unknown
): SkillValidationError | undefined {
  if (additionalContext === undefined || additionalContext === null) {
    return undefined; // Optional field
  }

  if (typeof additionalContext !== 'string') {
    return createError('additionalContext', 'additionalContext must be a string');
  }

  return undefined;
}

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
export function validateSkillFrontmatter(rendered: string): ValidationError[] {
  const errors: ValidationError[] = [];

  let data: Record<string, unknown>;
  try {
    data = parseYamlFrontmatter(rendered);
  } catch (error) {
    errors.push(
      createError(
        'yaml',
        error instanceof Error ? error.message : 'Failed to parse YAML frontmatter'
      )
    );
    return errors;
  }

  // Check for frontmatter presence
  if (Object.keys(data).length === 0) {
    errors.push(createError('frontmatter', 'No YAML frontmatter found'));
    return errors;
  }

  // Validate required field: name
  const nameError = validateNameFormat(data.name);
  if (nameError) {
    errors.push(nameError);
  }

  // Validate required field: description
  const descriptionError = validateDescription(data.description);
  if (descriptionError) {
    errors.push(descriptionError);
  }

  // Validate optional field: additionalContext
  const additionalContextError = validateAdditionalContext(data.additionalContext);
  if (additionalContextError) {
    errors.push(additionalContextError);
  }

  return errors;
}

/**
 * Validator Index
 *
 * Aggregates all validators and provides base types.
 * Single entry point for validation operations.
 */
/**
 * Base validation error interface
 */
export interface ValidationError {
    /** Field name that failed validation */
    field: string;
    /** Human-readable error message */
    message: string;
    /** Optional line number for source location */
    line?: number;
}
/**
 * Result of a validation operation
 */
export interface ValidationResult {
    /** Whether validation passed (no errors) */
    valid: boolean;
    /** Array of validation errors (empty if valid) */
    errors: ValidationError[];
}
export { validateSkillFrontmatter, parseYamlFrontmatter, type SkillValidationError, type SkillValidationErrorField, } from './skill.js';
export { validateAgentFrontmatter } from './agent.js';
export { validateHookJson } from './hook.js';
/**
 * Validates content based on type
 *
 * Routes to appropriate validator based on the content type.
 * Returns aggregated validation result.
 *
 * @param rendered - The rendered content to validate
 * @param type - The type of content to validate
 * @returns ValidationResult with valid flag and errors array
 *
 * @example
 * const result = validateAll(renderedContent, 'skill');
 * if (!result.valid) {
 *   console.error('Validation failed:', result.errors);
 * }
 */
export declare function validateAll(rendered: string, type: 'skill' | 'agent' | 'hook'): Promise<ValidationResult>;
//# sourceMappingURL=index.d.ts.map
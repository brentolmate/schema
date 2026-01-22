/**
 * LLM output validator following guardrails pattern
 *
 * Ensures LLM-generated content matches expected structure before
 * integration with templates. Uses simple JSON.parse + manual
 * validation (no Zod dependency).
 */
/**
 * Output schema type definition
 * Maps field names to their expected types
 */
export type OutputSchema = Record<string, 'string' | 'string[]' | 'object'>;
/**
 * Validation result interface
 */
export interface ValidationResult {
    valid: boolean;
    errors: string[];
}
/**
 * Domain-specific validation constraints
 */
interface ValidationConstraints {
    minLength?: number;
    maxLength?: number;
    minItems?: number;
    maxItems?: number;
}
/**
 * Content validator class
 *
 * Validates LLM-generated content against expected schemas
 * with domain-specific constraints.
 */
export declare class ContentValidator {
    private constraints;
    constructor();
    /**
     * Validates content against a schema
     *
     * @param content - Content to validate
     * @param schema - Expected schema mapping field names to types
     * @returns Validation result with valid flag and errors array
     */
    validate(content: unknown, schema: OutputSchema): ValidationResult;
    /**
     * Validates content against constraints
     */
    private validateConstraints;
    /**
     * Checks if validation result is valid
     *
     * @param result - Validation result to check
     * @returns True if content is valid
     */
    isValid(result: ValidationResult): boolean;
    /**
     * Sets custom constraints for a field
     *
     * @param field - Field name
     * @param constraints - Constraints to apply
     */
    setConstraints(field: string, constraints: ValidationConstraints): void;
    /**
     * Gets constraints for a field
     *
     * @param field - Field name
     * @returns Constraints or undefined if not set
     */
    getConstraints(field: string): ValidationConstraints | undefined;
}
/**
 * Validates content with fallback return
 *
 * Awaits generator function, validates output, and returns
 * the content if valid. Otherwise returns fallback.
 *
 * @param generator - Async function that generates content
 * @param schema - Expected schema mapping field names to types
 * @param fallback - Fallback value to return on validation failure
 * @returns Validated content or fallback
 */
export declare function validateWithFallback<T>(generator: () => Promise<T>, schema: OutputSchema, fallback: T): Promise<T>;
/**
 * Creates a new validator instance
 *
 * @param constraints - Optional initial constraints
 * @returns New ContentValidator instance
 */
export declare function createValidator(constraints?: Record<string, ValidationConstraints>): ContentValidator;
/**
 * Validates content using default validator
 *
 * @param content - Content to validate
 * @param schema - Expected schema mapping field names to types
 * @returns Validation result with valid flag and errors array
 */
export declare function validate(content: unknown, schema: OutputSchema): ValidationResult;
/**
 * Checks if validation result is valid (convenience alias)
 *
 * @param result - Validation result to check
 * @returns True if content is valid
 */
export declare function isValid(result: ValidationResult): boolean;
export {};
//# sourceMappingURL=validator.d.ts.map
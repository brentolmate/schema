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
export class ContentValidator {
  private constraints: Map<string, ValidationConstraints>;

  constructor() {
    this.constraints = new Map();

    // Default domain-specific constraints
    this.constraints.set('criteria', { minItems: 3, maxItems: 10 });
    this.constraints.set('focus', { minItems: 1, maxItems: 10 });
    this.constraints.set('workflow', { minItems: 1, maxItems: 10 });
    this.constraints.set('verificationInstructions', { minItems: 1, maxItems: 10 });
    this.constraints.set('indicators', { minItems: 1, maxItems: 10 });
    this.constraints.set('prevention', { minItems: 1, maxItems: 10 });
    this.constraints.set('remediation', { minItems: 1, maxItems: 10 });
  }

  /**
   * Validates content against a schema
   *
   * @param content - Content to validate
   * @param schema - Expected schema mapping field names to types
   * @returns Validation result with valid flag and errors array
   */
  validate(content: unknown, schema: OutputSchema): ValidationResult {
    const errors: string[] = [];

    // Check content is an object and not null
    if (typeof content !== 'object' || content === null || Array.isArray(content)) {
      return {
        valid: false,
        errors: ['Content must be a non-null object']
      };
    }

    const contentObj = content as Record<string, unknown>;

    // Check each schema key
    for (const [key, expectedType] of Object.entries(schema)) {
      // Check field exists
      if (!(key in contentObj)) {
        errors.push(`Missing required field: ${key}`);
        continue;
      }

      const value = contentObj[key];

      // Type check based on expected type
      switch (expectedType) {
        case 'string':
          if (typeof value !== 'string') {
            errors.push(`Field "${key}" must be a string, got ${typeof value}`);
          } else {
            this.validateConstraints(key, value, errors);
          }
          break;

        case 'string[]':
          if (!Array.isArray(value)) {
            errors.push(`Field "${key}" must be an array, got ${typeof value}`);
          } else {
            // Check all items are strings
            for (let i = 0; i < value.length; i++) {
              if (typeof value[i] !== 'string') {
                errors.push(`Field "${key}[${i}]" must be a string, got ${typeof value[i]}`);
              }
            }
            this.validateConstraints(key, value, errors);
          }
          break;

        case 'object':
          if (typeof value !== 'object' || value === null || Array.isArray(value)) {
            errors.push(`Field "${key}" must be an object, got ${typeof value}`);
          }
          break;

        default:
          errors.push(`Unknown type for field "${key}": ${expectedType}`);
      }
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }

  /**
   * Validates content against constraints
   */
  private validateConstraints(key: string, value: string | string[], errors: string[]): void {
    const constraint = this.constraints.get(key);
    if (!constraint) {
      return;
    }

    if (typeof value === 'string') {
      if (constraint.minLength !== undefined && value.length < constraint.minLength) {
        errors.push(`Field "${key}" length ${value.length} is below minimum ${constraint.minLength}`);
      }
      if (constraint.maxLength !== undefined && value.length > constraint.maxLength) {
        errors.push(`Field "${key}" length ${value.length} exceeds maximum ${constraint.maxLength}`);
      }
    } else if (Array.isArray(value)) {
      if (constraint.minItems !== undefined && value.length < constraint.minItems) {
        errors.push(`Field "${key}" has ${value.length} items, below minimum ${constraint.minItems}`);
      }
      if (constraint.maxItems !== undefined && value.length > constraint.maxItems) {
        errors.push(`Field "${key}" has ${value.length} items, exceeds maximum ${constraint.maxItems}`);
      }
    }
  }

  /**
   * Checks if validation result is valid
   *
   * @param result - Validation result to check
   * @returns True if content is valid
   */
  isValid(result: ValidationResult): boolean {
    return result.valid;
  }

  /**
   * Sets custom constraints for a field
   *
   * @param field - Field name
   * @param constraints - Constraints to apply
   */
  setConstraints(field: string, constraints: ValidationConstraints): void {
    this.constraints.set(field, constraints);
  }

  /**
   * Gets constraints for a field
   *
   * @param field - Field name
   * @returns Constraints or undefined if not set
   */
  getConstraints(field: string): ValidationConstraints | undefined {
    return this.constraints.get(field);
  }
}

/**
 * Default validator instance
 */
const defaultValidator = new ContentValidator();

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
export async function validateWithFallback<T>(
  generator: () => Promise<T>,
  schema: OutputSchema,
  fallback: T
): Promise<T> {
  try {
    const content = await generator();

    // Validate if content is an object
    if (typeof content === 'object' && content !== null && !Array.isArray(content)) {
      const result = defaultValidator.validate(content, schema);

      if (!result.valid) {
        console.warn('Content validation failed, using fallback:');
        for (const error of result.errors) {
          console.warn(`  - ${error}`);
        }
        return fallback;
      }
    }

    return content;
  } catch (error) {
    console.warn('Generator function failed, using fallback:', error);
    return fallback;
  }
}

/**
 * Creates a new validator instance
 *
 * @param constraints - Optional initial constraints
 * @returns New ContentValidator instance
 */
export function createValidator(
  constraints?: Record<string, ValidationConstraints>
): ContentValidator {
  const validator = new ContentValidator();

  if (constraints) {
    for (const [field, constraint] of Object.entries(constraints)) {
      validator.setConstraints(field, constraint);
    }
  }

  return validator;
}

/**
 * Validates content using default validator
 *
 * @param content - Content to validate
 * @param schema - Expected schema mapping field names to types
 * @returns Validation result with valid flag and errors array
 */
export function validate(content: unknown, schema: OutputSchema): ValidationResult {
  return defaultValidator.validate(content, schema);
}

/**
 * Checks if validation result is valid (convenience alias)
 *
 * @param result - Validation result to check
 * @returns True if content is valid
 */
export function isValid(result: ValidationResult): boolean {
  return defaultValidator.isValid(result);
}

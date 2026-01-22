/**
 * Model Validator - Validates Domain Model IR completeness
 *
 * Ensures all 6 universal concepts are present and properly defined
 * before proceeding to template generation in Phase 2.
 */
import type { DomainModelIR, UniversalConcepts } from '../interview/types.js';
/**
 * Severity levels for validation issues
 */
export type Severity = 'critical' | 'error' | 'warning';
/**
 * Validation error for a specific field
 */
export interface ValidationError {
    field: string;
    message: string;
    severity: Severity;
}
/**
 * Validation result with errors and warnings
 */
export interface ValidationResult {
    valid: boolean;
    errors: ValidationError[];
    warnings: ValidationError[];
}
/**
 * Validates the completeness of a Domain Model IR
 *
 * Checks all 6 universal concepts are present and have required fields.
 * Critical errors prevent progression to Phase 2.
 *
 * @param ir - The Domain Model IR to validate
 * @returns Validation result with errors and warnings
 */
export declare function validateCompleteness(ir: DomainModelIR): ValidationResult;
/**
 * Checks required fields for a specific concept
 *
 * @param concept - The concept to validate
 * @param conceptName - Name of the concept type
 * @returns Array of validation errors
 */
export declare function checkRequiredFields(concept: UniversalConcepts[keyof UniversalConcepts], conceptName: keyof UniversalConcepts): ValidationError[];
/**
 * Checks recommended (but not required) fields for a concept
 *
 * @param concept - The concept to validate
 * @param conceptName - Name of the concept type
 * @returns Array of validation warnings
 */
export declare function checkRecommendedFields(concept: UniversalConcepts[keyof UniversalConcepts], conceptName: keyof UniversalConcepts): ValidationError[];
/**
 * Checks if the IR is valid enough for template generation
 *
 * Allows warnings but blocks on critical errors.
 * Users can explicitly choose to proceed with incomplete models.
 *
 * @param ir - The Domain Model IR to check
 * @returns True if valid for generation
 */
export declare function isValidForGeneration(ir: DomainModelIR): boolean;
/**
 * Gets a user-friendly summary of validation issues
 *
 * @param result - Validation result to summarize
 * @returns Formatted summary string
 */
export declare function summarizeValidation(result: ValidationResult): string;
/**
 * Gets missing concept names from the IR
 *
 * @param ir - The Domain Model IR to check
 * @returns Array of missing concept names
 */
export declare function getMissingConcepts(ir: DomainModelIR): string[];
/**
 * Gets a validation score (0-1) for the IR completeness
 *
 * @param ir - The Domain Model IR to score
 * @returns Score from 0 (empty) to 1 (complete)
 */
export declare function getCompletenessScore(ir: DomainModelIR): number;
/**
 * Formats the completeness score as a percentage
 *
 * @param score - Score from getCompletenessScore
 * @returns Formatted percentage string
 */
export declare function formatScore(score: number): string;
/**
 * Checks if a partial IR can be upgraded to a full IR
 *
 * @param partialIR - The partial IR to check
 * @returns True if all concepts are present
 */
export declare function isFullIR(partialIR: Partial<DomainModelIR>): boolean;
/**
 * Gets suggested next steps for completing the model
 *
 * @param ir - The Domain Model IR to analyze
 * @returns Array of suggested next steps
 */
export declare function getSuggestedNextSteps(ir: DomainModelIR): string[];
/**
 * Validates that a concept has a valid name
 *
 * @param name - The name to validate
 * @returns True if valid
 */
export declare function isValidConceptName(name: string): boolean;
/**
 * Validates that synonyms are valid
 *
 * @param synonyms - Array of synonyms to validate
 * @returns True if valid
 */
export declare function isValidSynonyms(synonyms: string[]): boolean;
//# sourceMappingURL=validator.d.ts.map
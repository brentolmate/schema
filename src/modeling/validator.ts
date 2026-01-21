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
export function validateCompleteness(ir: DomainModelIR): ValidationResult {
  const errors: ValidationError[] = [];
  const warnings: ValidationError[] = [];

  // Check meta fields
  if (!ir.meta.domainName || ir.meta.domainName.trim() === '') {
    errors.push({
      field: 'meta.domainName',
      message: 'Domain name is required',
      severity: 'critical'
    });
  }

  // Check all 6 universal concepts exist
  const allConceptKeys: (keyof UniversalConcepts)[] = [
    'project',
    'unit',
    'phase',
    'artifact',
    'degradation',
    'verification'
  ];

  for (const key of allConceptKeys) {
    const concept = ir.concepts[key];

    if (!concept) {
      errors.push({
        field: `concepts.${key}`,
        message: `Missing required concept: ${key}`,
        severity: 'critical'
      });
      continue;
    }

    // Validate concept-specific fields
    const conceptErrors = checkRequiredFields(concept, key);
    errors.push(...conceptErrors);
  }

  // Check for warnings (optional but recommended fields)
  for (const key of allConceptKeys) {
    const concept = ir.concepts[key];
    if (!concept) continue;

    const conceptWarnings = checkRecommendedFields(concept, key);
    warnings.push(...conceptWarnings);
  }

  return {
    valid: !errors.some((e) => e.severity === 'critical'),
    errors,
    warnings
  };
}

/**
 * Checks required fields for a specific concept
 *
 * @param concept - The concept to validate
 * @param conceptName - Name of the concept type
 * @returns Array of validation errors
 */
export function checkRequiredFields(
  concept: UniversalConcepts[keyof UniversalConcepts],
  conceptName: keyof UniversalConcepts
): ValidationError[] {
  const errors: ValidationError[] = [];

  // Base field checks for all concepts
  if (!concept.name || concept.name.trim() === '') {
    errors.push({
      field: `concepts.${conceptName}.name`,
      message: `${conceptName} concept must have a name`,
      severity: 'critical'
    });
  }

  if (!concept.synonyms || concept.synonyms.length === 0) {
    errors.push({
      field: `concepts.${conceptName}.synonyms`,
      message: `${conceptName} concept must have at least one synonym (can be the name itself)`,
      severity: 'error'
    });
  }

  // Concept-specific field checks
  switch (conceptName) {
    case 'unit':
      if (!('completionCriteria' in concept) || !concept.completionCriteria) {
        errors.push({
          field: 'concepts.unit.completionCriteria',
          message: 'Unit concept requires completion criteria',
          severity: 'error'
        });
      } else if (concept.completionCriteria.length === 0) {
        errors.push({
          field: 'concepts.unit.completionCriteria',
          message: 'Unit concept must have at least one completion criterion',
          severity: 'error'
        });
      }
      break;

    case 'verification':
      if (!('methods' in concept) || !concept.methods) {
        errors.push({
          field: 'concepts.verification.methods',
          message: 'Verification concept requires verification methods',
          severity: 'error'
        });
      } else if (concept.methods.length === 0) {
        errors.push({
          field: 'concepts.verification.methods',
          message: 'Verification concept must have at least one verification method',
          severity: 'error'
        });
      }
      break;
  }

  return errors;
}

/**
 * Checks recommended (but not required) fields for a concept
 *
 * @param concept - The concept to validate
 * @param conceptName - Name of the concept type
 * @returns Array of validation warnings
 */
export function checkRecommendedFields(
  concept: UniversalConcepts[keyof UniversalConcepts],
  conceptName: keyof UniversalConcepts
): ValidationError[] {
  const warnings: ValidationError[] = [];

  // Base recommended field: description
  if (!concept.description || concept.description.trim() === '') {
    warnings.push({
      field: `concepts.${conceptName}.description`,
      message: `${conceptName} concept should have a description for context`,
      severity: 'warning'
    });
  }

  // Check for reasonable synonym count
  if (concept.synonyms.length === 1 && concept.synonyms[0] === concept.name) {
    warnings.push({
      field: `concepts.${conceptName}.synonyms`,
      message: `${conceptName} concept only has itself as a synonym; consider adding alternative terms`,
      severity: 'warning'
    });
  }

  // Concept-specific recommended fields
  switch (conceptName) {
    case 'phase':
      if (!('ordering' in concept) || !concept.ordering) {
        warnings.push({
          field: 'concepts.phase.ordering',
          message: 'Phase concept should include natural ordering for better workflow generation',
          severity: 'warning'
        });
      }
      break;

    case 'artifact':
      if (!('formats' in concept) || !concept.formats) {
        warnings.push({
          field: 'concepts.artifact.formats',
          message: 'Artifact concept should include formats for better template generation',
          severity: 'warning'
        });
      }
      break;

    case 'degradation':
      if (!('sources' in concept) || !concept.sources) {
        warnings.push({
          field: 'concepts.degradation.sources',
          message: 'Degradation concept should include sources/symptoms',
          severity: 'warning'
        });
      }
      break;
  }

  return warnings;
}

/**
 * Checks if the IR is valid enough for template generation
 *
 * Allows warnings but blocks on critical errors.
 * Users can explicitly choose to proceed with incomplete models.
 *
 * @param ir - The Domain Model IR to check
 * @returns True if valid for generation
 */
export function isValidForGeneration(ir: DomainModelIR): boolean {
  const result = validateCompleteness(ir);
  return result.valid;
}

/**
 * Gets a user-friendly summary of validation issues
 *
 * @param result - Validation result to summarize
 * @returns Formatted summary string
 */
export function summarizeValidation(result: ValidationResult): string {
  const lines: string[] = [];

  if (result.errors.length === 0 && result.warnings.length === 0) {
    return 'Validation passed: Domain model is complete.';
  }

  if (result.errors.length > 0) {
    const critical = result.errors.filter((e) => e.severity === 'critical').length;
    const regular = result.errors.filter((e) => e.severity === 'error').length;

    lines.push(`Errors found: ${result.errors.length}`);
    if (critical > 0) {
      lines.push(`  - ${critical} critical error(s) that must be fixed`);
    }
    if (regular > 0) {
      lines.push(`  - ${regular} error(s) that should be fixed`);
    }

    lines.push('');
    lines.push('Errors:');
    result.errors.forEach((e, i) => {
      const prefix = e.severity === 'critical' ? '[CRITICAL]' : '[ERROR]';
      lines.push(`  ${i + 1}. ${prefix} ${e.field}: ${e.message}`);
    });
  }

  if (result.warnings.length > 0) {
    if (lines.length > 0) lines.push('');
    lines.push(`Warnings: ${result.warnings.length}`);
    lines.push('Warnings:');
    result.warnings.forEach((e, i) => {
      lines.push(`  ${i + 1}. ${e.field}: ${e.message}`);
    });
  }

  return lines.join('\n');
}

/**
 * Gets missing concept names from the IR
 *
 * @param ir - The Domain Model IR to check
 * @returns Array of missing concept names
 */
export function getMissingConcepts(ir: DomainModelIR): string[] {
  const missing: string[] = [];

  const allConceptKeys: (keyof UniversalConcepts)[] = [
    'project',
    'unit',
    'phase',
    'artifact',
    'degradation',
    'verification'
  ];

  for (const key of allConceptKeys) {
    const concept = ir.concepts[key];
    if (!concept || !concept.name || concept.name.trim() === '') {
      missing.push(key);
    }
  }

  return missing;
}

/**
 * Gets a validation score (0-1) for the IR completeness
 *
 * @param ir - The Domain Model IR to score
 * @returns Score from 0 (empty) to 1 (complete)
 */
export function getCompletenessScore(ir: DomainModelIR): number {
  let score = 0;
  const maxScore = 10; // 6 concepts + meta + 3 concept-specific fields

  // Check meta (1 point)
  if (ir.meta.domainName && ir.meta.domainName.trim() !== '') {
    score += 1;
  }

  // Check each concept has name (6 points)
  const allConceptKeys: (keyof UniversalConcepts)[] = [
    'project',
    'unit',
    'phase',
    'artifact',
    'degradation',
    'verification'
  ];

  for (const key of allConceptKeys) {
    const concept = ir.concepts[key];
    if (concept && concept.name && concept.name.trim() !== '') {
      score += 1;
    }
  }

  // Bonus points for concept-specific fields (up to 3 points)
  if (ir.concepts.unit?.completionCriteria && ir.concepts.unit.completionCriteria.length > 0) {
    score += 1;
  }
  if (ir.concepts.phase?.ordering && ir.concepts.phase.ordering.length > 0) {
    score += 1;
  }
  if (ir.concepts.verification?.methods && ir.concepts.verification.methods.length > 0) {
    score += 1;
  }

  return Math.min(score / maxScore, 1);
}

/**
 * Formats the completeness score as a percentage
 *
 * @param score - Score from getCompletenessScore
 * @returns Formatted percentage string
 */
export function formatScore(score: number): string {
  return `${Math.round(score * 100)}%`;
}

/**
 * Checks if a partial IR can be upgraded to a full IR
 *
 * @param partialIR - The partial IR to check
 * @returns True if all concepts are present
 */
export function isFullIR(partialIR: Partial<DomainModelIR>): boolean {
  if (!partialIR.concepts) {
    return false;
  }

  const allConceptKeys: (keyof UniversalConcepts)[] = [
    'project',
    'unit',
    'phase',
    'artifact',
    'degradation',
    'verification'
  ];

  for (const key of allConceptKeys) {
    const concept = partialIR.concepts?.[key];
    if (!concept || !concept.name || concept.name.trim() === '') {
      return false;
    }
  }

  return true;
}

/**
 * Gets suggested next steps for completing the model
 *
 * @param ir - The Domain Model IR to analyze
 * @returns Array of suggested next steps
 */
export function getSuggestedNextSteps(ir: DomainModelIR): string[] {
  const steps: string[] = [];
  const missing = getMissingConcepts(ir);
  const result = validateCompleteness(ir);

  // Missing concepts
  if (missing.length > 0) {
    steps.push(
      `Define the missing concepts: ${missing.join(', ')}`,
      'For each missing concept, ask: "What do you call [concept] in your domain?"'
    );
  }

  // Missing completion criteria for unit
  if (!ir.concepts.unit?.completionCriteria) {
    steps.push(
      'Add completion criteria for the unit concept',
      'Ask: "How do you know when a single [unit] is complete?"'
    );
  }

  // Missing verification methods
  if (!ir.concepts.verification?.methods) {
    steps.push(
      'Add verification methods',
      'Ask: "How do you verify that work is correct?"'
    );
  }

  // Missing phase ordering
  if (!ir.concepts.phase?.ordering) {
    steps.push(
      'Add phase ordering',
      'Ask: "What is the natural sequence of phases in your workflow?"'
    );
  }

  // Has critical errors
  if (result.errors.some((e) => e.severity === 'critical')) {
    steps.push(
      'Resolve all critical errors before proceeding to generation',
      'Use the interview clarification features to fix inconsistencies'
    );
  }

  // All good
  if (steps.length === 0) {
    steps.push(
      'Domain model is complete!',
      'You can proceed to Phase 2: Template Generation'
    );
  }

  return steps;
}

/**
 * Validates that a concept has a valid name
 *
 * @param name - The name to validate
 * @returns True if valid
 */
export function isValidConceptName(name: string): boolean {
  return typeof name === 'string' && name.trim().length > 0 && name.length <= 100;
}

/**
 * Validates that synonyms are valid
 *
 * @param synonyms - Array of synonyms to validate
 * @returns True if valid
 */
export function isValidSynonyms(synonyms: string[]): boolean {
  return (
    Array.isArray(synonyms) &&
    synonyms.length > 0 &&
    synonyms.every((s) => typeof s === 'string' && s.trim().length > 0)
  );
}

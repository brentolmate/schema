/**
 * Type definitions for the template generation system
 *
 * Provides normalized structures for template consumption,
 * error reporting, and generation results.
 */
import type { DomainModelIR } from '../interview/types.js';
export type { DomainModelIR };
/**
 * Helper functions available in templates
 */
export interface TemplateHelpers {
    slugify: (str: string) => string;
    capitalize: (str: string) => string;
    pluralize: (str: string) => string;
    formatList: (items: string[], conjunction?: string) => string;
}
/**
 * Unified concept shape for templates
 * Normalizes all UniversalConcept types into a consistent structure
 */
export interface ViewModelConcept {
    name: string;
    slug: string;
    description?: string;
    extras: Record<string, unknown>;
}
/**
 * Domain information for templates
 */
export interface ViewModelDomain {
    name: string;
    slug: string;
    summary: string;
}
/**
 * All 6 universal concepts mapped to ViewModel format
 */
export interface ViewModelConcepts {
    project: ViewModelConcept;
    unit: ViewModelConcept;
    phase: ViewModelConcept;
    artifact: ViewModelConcept;
    degradation: ViewModelConcept;
    verification: ViewModelConcept;
}
/**
 * Normalized view model for template consumption
 * Transforms DomainModelIR into a template-friendly structure
 */
export interface ViewModel {
    domain: ViewModelDomain;
    concepts: ViewModelConcepts;
    helpers: TemplateHelpers;
    meta: {
        domainName: string;
        generatedAt: Date;
        schemaVersion: string;
    };
}
/**
 * Error type for generation operations
 */
export type GenerationErrorType = 'validation' | 'render' | 'write';
/**
 * Error reporting structure for generation operations
 */
export interface GenerationError {
    file: string;
    type: GenerationErrorType;
    message: string;
    line?: number;
}
/**
 * Result of a batch generation operation
 */
export interface GenerationResult {
    success: boolean;
    generated: string[];
    errors: GenerationError[];
}
/**
 * Template data for rendering
 */
export type TemplateData = Record<string, unknown>;
//# sourceMappingURL=types.d.ts.map
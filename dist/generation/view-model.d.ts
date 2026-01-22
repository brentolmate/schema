/**
 * View Model Transformation Layer
 *
 * Converts Domain Model IR into a normalized ViewModel structure
 * for template consumption. Adds slugs, helpers, and flattens
 * concept-specific fields.
 */
import type { DomainModelIR, UniversalConcepts } from '../interview/types.js';
import type { ViewModel, ViewModelConcept } from './types.js';
/**
 * Converts a UniversalConcept to ViewModelConcept
 * Adds slug field and flattens concept-specific fields into extras
 */
export declare function mapConcept(concept: UniversalConcepts[keyof UniversalConcepts]): ViewModelConcept;
/**
 * Generates a domain summary paragraph using domain vocabulary
 * Similar to serializer.ts generateOverviewParagraph pattern
 */
export declare function generateOverview(concepts: UniversalConcepts): string;
/**
 * Main transformation function
 * Converts DomainModelIR to ViewModel for template consumption
 */
export declare function toViewModel(ir: DomainModelIR): ViewModel;
export type { ViewModel };
//# sourceMappingURL=view-model.d.ts.map
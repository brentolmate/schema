/**
 * View Model Transformation Layer
 *
 * Converts Domain Model IR into a normalized ViewModel structure
 * for template consumption. Adds slugs, helpers, and flattens
 * concept-specific fields.
 */
import type { DomainModelIR, UniversalConcepts } from '../interview/types.js';
import type { ViewModel, ViewModelConcept, EnrichedViewModel, LLMContent } from './types.js';
import type { ContentGenerationResult } from './content/index.js';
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
/**
 * Enriches a ViewModel with LLM-generated content
 *
 * Creates a new EnrichedViewModel that combines the base ViewModel
 * with domain-specific LLM-generated content.
 *
 * @param viewModel - Base ViewModel from toViewModel()
 * @param llmContent - LLM-generated content from generateDomainContent()
 * @returns EnrichedViewModel with both template and LLM content
 *
 * @example
 * ```ts
 * const baseViewModel = toViewModel(ir);
 * const llmContent = await generateDomainContent(ir);
 * const enriched = enrichViewModel(baseViewModel, llmContent);
 * ```
 */
export declare function enrichViewModel(viewModel: ViewModel, llmContent: ContentGenerationResult): EnrichedViewModel;
/**
 * Creates an EnrichedViewModel directly from Domain Model IR and LLM content
 *
 * Convenience function that combines toViewModel() and enrichViewModel()
 * into a single call.
 *
 * @param ir - Domain Model IR with extracted concepts
 * @param llmContent - LLM-generated content from generateDomainContent()
 * @returns EnrichedViewModel with both template and LLM content
 *
 * @example
 * ```ts
 * const ir = await loadDomainModel('my-domain');
 * const llmContent = await generateDomainContent(ir);
 * const enriched = toEnrichedViewModel(ir, llmContent);
 * ```
 */
export declare function toEnrichedViewModel(ir: DomainModelIR, llmContent: ContentGenerationResult): EnrichedViewModel;
export type { EnrichedViewModel, LLMContent };
//# sourceMappingURL=view-model.d.ts.map
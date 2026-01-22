/**
 * Concept Mapper - Maps domain expert responses to universal concepts
 *
 * The 6 universal concepts:
 * - project: Container for work (repository, book, album, etc.)
 * - unit: Atomic work piece (function, scene, song, etc.)
 * - phase: Natural workflow stage (development, editing, mixing, etc.)
 * - artifact: Persistent output (commit, draft, recording, etc.)
 * - degradation: What rots over time (bugs, staleness, fatigue, etc.)
 * - verification: How you know it's right (tests, review, listening, etc.)
 */
import type { Message, PartialDomainModelIR, UniversalConcepts } from '../interview/types.js';
import type { ConceptHint } from './llm-client.js';
/**
 * Re-export UniversalConcepts for convenience
 */
export type { UniversalConcepts } from '../interview/types.js';
/**
 * Extracts concepts from conversation messages using LLM
 *
 * @param messages - Full conversation history
 * @returns Partial Domain Model IR with extracted concepts
 */
export declare function extractConcepts(messages: Message[]): Promise<PartialDomainModelIR>;
/**
 * Maps extracted concept hints to the UniversalConcepts structure
 *
 * @param hints - Array of concept hints from extraction
 * @returns Mapped universal concepts (partial, only includes concepts with sufficient confidence)
 */
export declare function mapToUniversals(hints: ConceptHint[]): Partial<UniversalConcepts>;
/**
 * Enriches a concept with additional details extracted from messages
 *
 * @param concept - The base concept to enrich
 * @param conceptName - Name of the universal concept type
 * @param messages - Conversation messages to extract enrichment from
 * @returns Enriched concept with concept-specific fields
 */
export declare function enrichConcept(concept: UniversalConcepts[keyof UniversalConcepts], conceptName: keyof UniversalConcepts, messages: Message[]): Promise<UniversalConcepts[keyof UniversalConcepts]>;
/**
 * Extracts synonyms for a concept from conversation messages
 *
 * @param conceptName - The domain-specific term to find synonyms for
 * @param messages - Conversation messages
 * @returns Array of synonym strings
 */
export declare function extractSynonyms(conceptName: string, messages: Message[]): string[];
/**
 * Validates if a concept hint has sufficient confidence for mapping
 *
 * @param hint - The concept hint to validate
 * @returns True if confidence meets threshold
 */
export declare function hasSufficientConfidence(hint: ConceptHint): boolean;
/**
 * Combines multiple concept hints for the same universal
 * Resolves conflicts by taking the highest confidence option
 *
 * @param hints - Array of hints for the same concept
 * @returns Combined concept hint
 */
export declare function combineConceptHints(hints: ConceptHint[]): ConceptHint | null;
//# sourceMappingURL=concept-mapper.d.ts.map
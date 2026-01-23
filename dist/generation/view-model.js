/**
 * View Model Transformation Layer
 *
 * Converts Domain Model IR into a normalized ViewModel structure
 * for template consumption. Adds slugs, helpers, and flattens
 * concept-specific fields.
 */
import { slugify, capitalize, pluralize, formatList } from './helpers.js';
/**
 * Extracts concept-specific fields into extras object
 * Uses Record<string, unknown> to handle varying concept-specific fields
 */
function extractExtras(concept) {
    const extras = {};
    // Cast concept as record to access concept-specific fields dynamically
    // Each concept type has its own optional fields (completionCriteria, ordering, etc.)
    const conceptRecord = concept;
    // Known concept-specific fields
    const specificFields = [
        'completionCriteria',
        'ordering',
        'formats',
        'sources',
        'methods',
        'frequency',
    ];
    for (const field of specificFields) {
        if (field in concept && conceptRecord[field] !== undefined) {
            extras[field] = conceptRecord[field];
        }
    }
    return extras;
}
/**
 * Converts a UniversalConcept to ViewModelConcept
 * Adds slug field and flattens concept-specific fields into extras
 */
export function mapConcept(concept) {
    return {
        name: concept.name,
        slug: slugify(concept.name),
        description: concept.description,
        extras: extractExtras(concept),
    };
}
/**
 * Generates a domain summary paragraph using domain vocabulary
 * Similar to serializer.ts generateOverviewParagraph pattern
 */
export function generateOverview(concepts) {
    const { project, unit, phase, artifact, degradation, verification } = concepts;
    const parts = [];
    // Project description
    parts.push(`Work is organized in **${project.name}**` +
        (project.synonyms.length > 0 ? ` (${project.synonyms.join(', ')})` : '') + '.');
    // Unit description
    if (unit.name) {
        parts.push(`The atomic unit of work is the **${unit.name}**` +
            (unit.synonyms.length > 0 ? ` (${unit.synonyms.join(', ')})` : '') + '.');
    }
    // Phase flow description
    if (phase.ordering && phase.ordering.length > 0) {
        parts.push(`Work progresses through: ${phase.ordering.join(' ')}.`);
    }
    else if (phase.name) {
        parts.push(`Work flows through **${phase.name}**.`);
    }
    // Artifact description
    if (artifact.name) {
        parts.push(`Persistent outputs are **${artifact.name}**` +
            (artifact.synonyms.length > 0 ? ` (${artifact.synonyms.join(', ')})` : '') + '.');
    }
    // Degradation description
    if (degradation.name) {
        parts.push(`Over time, **${degradation.name}**` +
            (degradation.synonyms.length > 0 ? ` (${degradation.synonyms.join(', ')})` : '') +
            ' may accumulate.');
    }
    // Verification description
    if (verification.name) {
        parts.push(`Quality is ensured through **${verification.name}**` +
            (verification.synonyms.length > 0 ? ` (${verification.synonyms.join(', ')})` : '') + '.');
    }
    return parts.join(' ');
}
/**
 * Creates the domain view model
 */
function createDomainViewModel(ir, summary) {
    return {
        name: ir.meta.domainName,
        slug: slugify(ir.meta.domainName),
        summary,
    };
}
/**
 * Creates the concepts view model
 * Maps all 6 universal concepts to ViewModelConcept format
 */
function createConceptsViewModel(concepts) {
    return {
        project: mapConcept(concepts.project),
        unit: mapConcept(concepts.unit),
        phase: mapConcept(concepts.phase),
        artifact: mapConcept(concepts.artifact),
        degradation: mapConcept(concepts.degradation),
        verification: mapConcept(concepts.verification),
    };
}
/**
 * Creates the helpers object for template use
 */
function createHelpersViewModel() {
    return {
        slugify,
        capitalize,
        pluralize,
        formatList,
    };
}
/**
 * Main transformation function
 * Converts DomainModelIR to ViewModel for template consumption
 */
export function toViewModel(ir) {
    const overview = generateOverview(ir.concepts);
    return {
        domain: createDomainViewModel(ir, overview),
        concepts: createConceptsViewModel(ir.concepts),
        helpers: createHelpersViewModel(),
        meta: {
            domainName: ir.meta.domainName,
            generatedAt: ir.meta.generatedAt,
            schemaVersion: ir.meta.schemaVersion,
        },
    };
}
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
export function enrichViewModel(viewModel, llmContent) {
    return {
        ...viewModel,
        llmContent: {
            verificationCriteria: llmContent.verificationCriteria,
            agentContent: llmContent.agentContent,
            degradationContent: llmContent.degradationContent,
        },
    };
}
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
export function toEnrichedViewModel(ir, llmContent) {
    const viewModel = toViewModel(ir);
    return enrichViewModel(viewModel, llmContent);
}
//# sourceMappingURL=view-model.js.map
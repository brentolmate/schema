/**
 * View Model Transformation Layer
 *
 * Converts Domain Model IR into a normalized ViewModel structure
 * for template consumption. Adds slugs, helpers, and flattens
 * concept-specific fields.
 */

import type { DomainModelIR, UniversalConcepts } from '../interview/types.js';
import type {
  ViewModel,
  ViewModelConcept,
  ViewModelConcepts,
  ViewModelDomain,
} from './types.js';
import { slugify, capitalize, pluralize, formatList } from './helpers.js';

/**
 * Extracts concept-specific fields into extras object
 * Uses Record<string, unknown> to handle varying concept-specific fields
 */
function extractExtras(concept: UniversalConcepts[keyof UniversalConcepts]): Record<string, unknown> {
  const extras: Record<string, unknown> = {};

  // Cast concept as record to access concept-specific fields dynamically
  // Each concept type has its own optional fields (completionCriteria, ordering, etc.)
  const conceptRecord = concept as unknown as Record<string, unknown>;

  // Known concept-specific fields
  const specificFields = [
    'completionCriteria',
    'ordering',
    'formats',
    'sources',
    'methods',
    'frequency',
  ] as const;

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
export function mapConcept(
  concept: UniversalConcepts[keyof UniversalConcepts]
): ViewModelConcept {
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
export function generateOverview(concepts: UniversalConcepts): string {
  const { project, unit, phase, artifact, degradation, verification } = concepts;
  const parts: string[] = [];

  // Project description
  parts.push(
    `Work is organized in **${project.name}**` +
      (project.synonyms.length > 0 ? ` (${project.synonyms.join(', ')})` : '') + '.'
  );

  // Unit description
  if (unit.name) {
    parts.push(
      `The atomic unit of work is the **${unit.name}**` +
        (unit.synonyms.length > 0 ? ` (${unit.synonyms.join(', ')})` : '') + '.'
    );
  }

  // Phase flow description
  if (phase.ordering && phase.ordering.length > 0) {
    parts.push(`Work progresses through: ${phase.ordering.join(' ')}.`);
  } else if (phase.name) {
    parts.push(`Work flows through **${phase.name}**.`);
  }

  // Artifact description
  if (artifact.name) {
    parts.push(
      `Persistent outputs are **${artifact.name}**` +
        (artifact.synonyms.length > 0 ? ` (${artifact.synonyms.join(', ')})` : '') + '.'
    );
  }

  // Degradation description
  if (degradation.name) {
    parts.push(
      `Over time, **${degradation.name}**` +
        (degradation.synonyms.length > 0 ? ` (${degradation.synonyms.join(', ')})` : '') +
        ' may accumulate.'
    );
  }

  // Verification description
  if (verification.name) {
    parts.push(
      `Quality is ensured through **${verification.name}**` +
        (verification.synonyms.length > 0 ? ` (${verification.synonyms.join(', ')})` : '') + '.'
    );
  }

  return parts.join(' ');
}

/**
 * Creates the domain view model
 */
function createDomainViewModel(ir: DomainModelIR, summary: string): ViewModelDomain {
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
function createConceptsViewModel(concepts: UniversalConcepts): ViewModelConcepts {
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
function createHelpersViewModel(): { slugify: typeof slugify; capitalize: typeof capitalize; pluralize: typeof pluralize; formatList: typeof formatList; } {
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
export function toViewModel(ir: DomainModelIR): ViewModel {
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

// Export the type for external use
export type { ViewModel };

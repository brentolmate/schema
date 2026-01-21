/**
 * IR Serializer - Converts Domain Model IR to/from Markdown with YAML frontmatter
 *
 * Produces human-readable Markdown files with embedded YAML frontmatter for parsing.
 * The prose is for humans, the frontmatter is for machines.
 */

import matter from 'gray-matter';
import type { DomainModelIR, UniversalConcepts } from '../interview/types.js';

/**
 * Frontmatter schema for domain model files
 */
export interface DomainModelFrontmatter {
  schema: string;
  domain: string;
  generatedAt: string;
  concepts: SerializedConcepts;
}

/**
 * Serialized concepts for frontmatter
 */
export interface SerializedConcepts {
  project?: SerializedConcept;
  unit?: SerializedConcept;
  phase?: SerializedConcept;
  artifact?: SerializedConcept;
  degradation?: SerializedConcept;
  verification?: SerializedConcept;
}

/**
 * Serialized concept for frontmatter
 */
export interface SerializedConcept {
  name: string;
  synonyms: string[];
  description?: string;
  completionCriteria?: string[];
  ordering?: string[];
  formats?: string[];
  sources?: string[];
  methods?: string[];
  frequency?: string;
}

/**
 * Parsed frontmatter data
 */
interface FrontmatterData {
  schema?: string;
  domain?: string;
  generatedAt?: string;
  concepts?: SerializedConcepts;
}

/**
 * Serializes a Domain Model IR to Markdown with YAML frontmatter
 *
 * @param ir - The Domain Model IR to serialize
 * @returns Complete Markdown string with YAML frontmatter
 */
export function serializeToMarkdown(ir: DomainModelIR): string {
  const frontmatter = buildFrontmatter(ir);
  const prose = generateProseSummary(ir);

  return matter.stringify(prose, frontmatter);
}

/**
 * Parses a Markdown file with YAML frontmatter into a Domain Model IR
 *
 * @param markdownContent - Markdown string with YAML frontmatter
 * @returns Parsed Domain Model IR
 */
export function parseFromMarkdown(markdownContent: string): DomainModelIR {
  const parsed = matter(markdownContent);
  const data = parsed.data as FrontmatterData;
  const proseContent = parsed.content;

  // Validate frontmatter structure
  validateFrontmatter(data);

  return {
    meta: {
      domainName: data.domain || '',
      generatedAt: new Date(data.generatedAt || Date.now()),
      schemaVersion: data.schema?.split('/')[1] || '1.0.0'
    },
    concepts: parseConcepts(data.concepts || {}),
    examples: extractExamples(proseContent)
  };
}

/**
 * Formats a single concept section for the prose content
 *
 * @param concept - The concept to format
 * @param conceptName - The universal concept name
 * @returns Formatted Markdown section
 */
export function formatConceptSection(
  concept: UniversalConcepts[keyof UniversalConcepts],
  conceptName: string
): string {
  const { name, synonyms, description } = concept;

  const lines: string[] = [
    `### ${conceptName}: ${name}`,
    '',
    `**Domain terminology:** ${name}`,
    ''
  ];

  if (synonyms && synonyms.length > 0) {
    lines.push(`**Also known as:** ${synonyms.join(', ')}`, '');
  }

  if (description) {
    lines.push(description, '');
  }

  // Add concept-specific fields
  if ('completionCriteria' in concept && concept.completionCriteria) {
    lines.push('**Completion criteria:**');
    concept.completionCriteria.forEach((c) => lines.push(`- ${c}`));
    lines.push('');
  }

  if ('ordering' in concept && concept.ordering) {
    lines.push('**Typical sequence:**');
    lines.push(concept.ordering.join(' → '), '');
  }

  if ('formats' in concept && concept.formats) {
    lines.push('**Formats:**');
    concept.formats.forEach((f) => lines.push(`- ${f}`));
    lines.push('');
  }

  if ('sources' in concept && concept.sources) {
    lines.push('**Sources/symptoms:**');
    concept.sources.forEach((s) => lines.push(`- ${s}`));
    lines.push('');
  }

  if ('methods' in concept && concept.methods) {
    lines.push('**Verification methods:**');
    concept.methods.forEach((m) => lines.push(`- ${m}`));
    lines.push('');
  }

  return lines.join('\n');
}

/**
 * Generates natural language prose summary of the domain model
 *
 * @param ir - The Domain Model IR
 * @returns Prose Markdown content
 */
export function generateProseSummary(ir: DomainModelIR): string {
  const { meta, concepts } = ir;
  const { project, phase } = concepts;

  const lines: string[] = [
    `# ${capitalize(meta.domainName)} Domain Model`,
    '',
    '## Overview',
    '',
    generateOverviewParagraph(concepts),
    '',
    '## Universal Concepts',
    ''
  ];

  // Add each concept section
  const conceptOrder: (keyof UniversalConcepts)[] = [
    'project',
    'unit',
    'phase',
    'artifact',
    'degradation',
    'verification'
  ];

  for (const key of conceptOrder) {
    if (concepts[key]) {
      lines.push(formatConceptSection(concepts[key], key));
    }
  }

  // Add workflows section if we have phase ordering
  if (phase.ordering && phase.ordering.length > 0) {
    lines.push('## Typical Workflow', '');
    lines.push(`The typical ${project.name} follows this sequence:`, '');
    lines.push(phase.ordering.map((p) => `1. ${p}`).join('\n'), '');
  }

  return lines.join('\n');
}

/**
 * Builds the frontmatter object from a Domain Model IR
 */
function buildFrontmatter(ir: DomainModelIR): Record<string, unknown> {
  const concepts: SerializedConcepts = {};

  // Serialize each concept
  for (const [key, concept] of Object.entries(ir.concepts)) {
    concepts[key as keyof SerializedConcepts] = {
      name: concept.name,
      synonyms: concept.synonyms,
      description: concept.description,
      ...(concept.completionCriteria && { completionCriteria: concept.completionCriteria }),
      ...(concept.ordering && { ordering: concept.ordering }),
      ...(concept.formats && { formats: concept.formats }),
      ...(concept.sources && { sources: concept.sources }),
      ...(concept.methods && { methods: concept.methods }),
      ...(concept.frequency && { frequency: concept.frequency })
    };
  }

  return {
    schema: 'schema-domain-model/v1',
    domain: ir.meta.domainName,
    generatedAt: ir.meta.generatedAt.toISOString(),
    concepts
  };
}

/**
 * Validates frontmatter structure
 */
function validateFrontmatter(data: FrontmatterData): void {
  if (!data.schema) {
    throw new Error('Missing schema version in frontmatter');
  }

  if (data.schema !== 'schema-domain-model/v1') {
    throw new Error(`Unsupported schema version: ${data.schema}`);
  }

  if (!data.domain) {
    throw new Error('Missing domain name in frontmatter');
  }
}

/**
 * Parses concepts from frontmatter
 */
function parseConcepts(data: SerializedConcepts): UniversalConcepts {
  return {
    project: parseConcept(data.project, 'project'),
    unit: parseConcept(data.unit, 'unit'),
    phase: parseConcept(data.phase, 'phase'),
    artifact: parseConcept(data.artifact, 'artifact'),
    degradation: parseConcept(data.degradation, 'degradation'),
    verification: parseConcept(data.verification, 'verification')
  };
}

/**
 * Parses a single concept from frontmatter data
 */
function parseConcept(
  data: SerializedConcept | undefined,
  key: string
): UniversalConcepts[keyof UniversalConcepts] {
  if (!data) {
    return {
      name: '',
      synonyms: []
    };
  }

  const base = {
    name: data.name || '',
    synonyms: data.synonyms || [],
    description: data.description
  };

  // Add concept-specific fields
  switch (key) {
    case 'unit':
      return {
        ...base,
        completionCriteria: data.completionCriteria
      };

    case 'phase':
      return {
        ...base,
        ordering: data.ordering
      };

    case 'artifact':
      return {
        ...base,
        formats: data.formats
      };

    case 'degradation':
      return {
        ...base,
        sources: data.sources
      };

    case 'verification':
      return {
        ...base,
        methods: data.methods,
        frequency: data.frequency
      };

    case 'project':
    default:
      return base;
  }
}

/**
 * Extracts examples from prose content
 */
function extractExamples(content: string): string[] {
  const examples: string[] = [];

  // Look for example blocks in content
  const exampleRegex = /[:\-]\s*(.+?(?:\n\s{2,}.+?)*)/g;
  const matches = content.matchAll(exampleRegex);

  for (const match of matches) {
    if (match[1]) {
      examples.push(match[1].trim());
    }
  }

  return examples;
}

/**
 * Generates the overview paragraph
 */
function generateOverviewParagraph(concepts: UniversalConcepts): string {
  const { project, unit, phase, artifact, degradation, verification } = concepts;

  const parts: string[] = [];

  parts.push(
    `This domain organizes work around projects called **${project.name}**` +
      `${project.synonyms.length > 0 ? ` (${project.synonyms.join(', ')})` : ''}.`
  );

  if (unit.name) {
    parts.push(
      `The atomic unit of work is the **${unit.name}**` +
        `${unit.synonyms.length > 0 ? ` (${unit.synonyms.join(', ')})` : ''}.`
    );
  }

  if (phase.name && phase.ordering) {
    parts.push(`Work progresses through phases: ${phase.ordering.join(' → ')}.`);
  }

  if (artifact.name) {
    parts.push(
      `Persistent outputs are **${artifact.name}**` +
        `${artifact.synonyms.length > 0 ? ` (${artifact.synonyms.join(', ')})` : ''}.`
    );
  }

  if (degradation.name) {
    parts.push(
      `Over time, **${degradation.name}**` +
        `${degradation.synonyms.length > 0 ? ` (${degradation.synonyms.join(', ')})` : ''} ` +
        `can degrade.`
    );
  }

  if (verification.name) {
    parts.push(
      `Work is verified through **${verification.name}**` +
        `${verification.synonyms.length > 0 ? ` (${verification.synonyms.join(', ')})` : ''}.`
    );
  }

  return parts.join(' ');
}

/**
 * Capitalizes the first letter of a string
 */
function capitalize(str: string): string {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Validates that a Markdown string has valid frontmatter structure
 *
 * @param content - Markdown content to validate
 * @returns True if valid
 */
export function isValidMarkdown(content: string): boolean {
  try {
    const { data } = matter(content);
    return (
      typeof (data as FrontmatterData).schema === 'string' &&
      typeof (data as FrontmatterData).domain === 'string' &&
      typeof (data as FrontmatterData).concepts === 'object'
    );
  } catch {
    return false;
  }
}

/**
 * Gets the schema version from a Markdown file
 *
 * @param content - Markdown content
 * @returns Schema version or null
 */
export function getSchemaVersion(content: string): string | null {
  try {
    const { data } = matter(content);
    return (data as FrontmatterData).schema || null;
  } catch {
    return null;
  }
}

/**
 * Updates the metadata of an existing Markdown file without changing concepts
 *
 * @param content - Existing Markdown content
 * @param updates - Metadata updates
 * @returns Updated Markdown content
 */
export function updateMetadata(
  content: string,
  updates: Partial<{ domainName: string; generatedAt: Date }>
): string {
  const { data, content: prose } = matter(content);

  const newData = {
    ...data,
    ...(updates.domainName && { domain: updates.domainName }),
    ...(updates.generatedAt && { generatedAt: updates.generatedAt.toISOString() })
  };

  return matter.stringify(prose, newData);
}

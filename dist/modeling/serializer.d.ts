/**
 * IR Serializer - Converts Domain Model IR to/from Markdown with YAML frontmatter
 *
 * Produces human-readable Markdown files with embedded YAML frontmatter for parsing.
 * The prose is for humans, the frontmatter is for machines.
 */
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
 * Serializes a Domain Model IR to Markdown with YAML frontmatter
 *
 * @param ir - The Domain Model IR to serialize
 * @returns Complete Markdown string with YAML frontmatter
 */
export declare function serializeToMarkdown(ir: DomainModelIR): string;
/**
 * Parses a Markdown file with YAML frontmatter into a Domain Model IR
 *
 * @param markdownContent - Markdown string with YAML frontmatter
 * @returns Parsed Domain Model IR
 */
export declare function parseFromMarkdown(markdownContent: string): DomainModelIR;
/**
 * Formats a single concept section for the prose content
 *
 * @param concept - The concept to format
 * @param conceptName - The universal concept name
 * @returns Formatted Markdown section
 */
export declare function formatConceptSection(concept: UniversalConcepts[keyof UniversalConcepts], conceptName: string): string;
/**
 * Generates natural language prose summary of the domain model
 *
 * @param ir - The Domain Model IR
 * @returns Prose Markdown content
 */
export declare function generateProseSummary(ir: DomainModelIR): string;
/**
 * Validates that a Markdown string has valid frontmatter structure
 *
 * @param content - Markdown content to validate
 * @returns True if valid
 */
export declare function isValidMarkdown(content: string): boolean;
/**
 * Gets the schema version from a Markdown file
 *
 * @param content - Markdown content
 * @returns Schema version or null
 */
export declare function getSchemaVersion(content: string): string | null;
/**
 * Updates the metadata of an existing Markdown file without changing concepts
 *
 * @param content - Existing Markdown content
 * @param updates - Metadata updates
 * @returns Updated Markdown content
 */
export declare function updateMetadata(content: string, updates: Partial<{
    domainName: string;
    generatedAt: Date;
}>): string;
//# sourceMappingURL=serializer.d.ts.map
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

import Anthropic from '@anthropic-ai/sdk';
import type { Message, PartialDomainModelIR, UniversalConcepts } from '../interview/types.js';
import type { ConceptHint } from './llm-client.js';

/**
 * Re-export UniversalConcepts for convenience
 */
export type { UniversalConcepts } from '../interview/types.js';

/**
 * Mapping confidence threshold
 * Concepts below this threshold are not auto-mapped
 */
const CONFIDENCE_THRESHOLD = 0.5;

/**
 * Default model for enrichment operations
 */
const DEFAULT_MODEL = 'claude-3-5-sonnet-20241022';

/**
 * Extracts concepts from conversation messages using LLM
 *
 * @param messages - Full conversation history
 * @returns Partial Domain Model IR with extracted concepts
 */
export async function extractConcepts(
  messages: Message[]
): Promise<PartialDomainModelIR> {
  // Build conversation text for LLM
  const conversationText = messages
    .filter((m) => m.role === 'user')
    .map((m) => m.content)
    .join('\n\n');

  if (!conversationText.trim()) {
    return emptyPartialIR();
  }

  try {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      console.warn('ANTHROPIC_API_KEY not set, skipping concept extraction');
      return emptyPartialIR();
    }

    const client = new Anthropic({ apiKey });

    const systemPrompt = `You are a domain modeling assistant. Extract the 6 universal concepts from the user's text.

Universal concepts to identify:
- project: The overarching work container (e.g., novel, software, campaign)
- unit: Atomic piece of work (e.g., scene, function, email)
- phase: Natural workflow stage (e.g., drafting, coding, design)
- artifact: Persistent output (e.g., manuscript, code, design file)
- degradation: What rots over time (e.g., plot holes, tech debt, creative fatigue)
- verification: How you know it's right (e.g., beta readers, tests, client approval)

Return ONLY valid JSON in this format:
{
  "concepts": {
    "project": {
      "name": "term used",
      "synonyms": ["alt terms"],
      "description": "brief description"
    },
    ... (include all concepts found, omit those not found)
  }
}`;

    const response = await client.messages.create({
      model: DEFAULT_MODEL,
      max_tokens: 4096,
      temperature: 0.3,
      system: systemPrompt,
      messages: [{ role: 'user', content: conversationText }]
    });

    const content = response.content[0];
    if (content.type !== 'text') {
      return emptyPartialIR();
    }

    const jsonMatch = content.text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return emptyPartialIR();
    }

    const parsed = JSON.parse(jsonMatch[0]);
    return {
      meta: {
        domainName: '',
        generatedAt: new Date(),
        schemaVersion: '1.0.0'
      },
      concepts: parsed.concepts || {},
      examples: []
    };
  } catch (error) {
    console.warn('Concept extraction failed:', error);
    return emptyPartialIR();
  }
}

/**
 * Maps extracted concept hints to the UniversalConcepts structure
 *
 * @param hints - Array of concept hints from extraction
 * @returns Mapped universal concepts (partial, only includes concepts with sufficient confidence)
 */
export function mapToUniversals(hints: ConceptHint[]): Partial<UniversalConcepts> {
  const universals: Partial<UniversalConcepts> = {};

  for (const hint of hints) {
    // Skip low-confidence mappings
    if (hint.confidence < CONFIDENCE_THRESHOLD) {
      continue;
    }

    // Map to the appropriate universal concept
    universals[hint.concept] = {
      name: hint.name,
      synonyms: hint.synonyms || [],
      description: hint.context
    };
  }

  return universals;
}

/**
 * Enriches a concept with additional details extracted from messages
 *
 * @param concept - The base concept to enrich
 * @param conceptName - Name of the universal concept type
 * @param messages - Conversation messages to extract enrichment from
 * @returns Enriched concept with concept-specific fields
 */
export async function enrichConcept(
  concept: UniversalConcepts[keyof UniversalConcepts],
  conceptName: keyof UniversalConcepts,
  messages: Message[]
): Promise<UniversalConcepts[keyof UniversalConcepts]> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return concept;
  }

  const client = new Anthropic({ apiKey });

  const conversationText = messages
    .filter((m) => m.role === 'user')
    .map((m) => m.content)
    .join('\n\n');

  // Build enrichment prompt based on concept type
  const enrichmentPrompt = buildEnrichmentPrompt(conceptName, concept, conversationText);

  if (!enrichmentPrompt) {
    return concept;
  }

  try {
    const response = await client.messages.create({
      model: DEFAULT_MODEL,
      max_tokens: 1024,
      temperature: 0.3,
      system: `Extract additional details for the ${conceptName} concept.
Return ONLY valid JSON with the relevant fields for this concept type.`,
      messages: [{ role: 'user', content: enrichmentPrompt }]
    });

    const content = response.content[0];
    if (content.type === 'text') {
      const jsonMatch = content.text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const enrichmentData = JSON.parse(jsonMatch[0]);
        return { ...concept, ...enrichmentData };
      }
    }
  } catch (error) {
    console.warn(`Concept enrichment failed for ${conceptName}:`, error);
  }

  return concept;
}

/**
 * Builds a concept-specific enrichment prompt
 */
function buildEnrichmentPrompt(
  conceptName: keyof UniversalConcepts,
  concept: UniversalConcepts[keyof UniversalConcepts],
  conversationText: string
): string | null {
  const baseContext = `
Current ${conceptName} concept:
- Name: ${concept.name}
- Synonyms: ${concept.synonyms.join(', ')}
${concept.description ? `- Description: ${concept.description}` : ''}

Conversation:
${conversationText.slice(0, 2000)}
`;

  switch (conceptName) {
    case 'unit':
      return `${baseContext}

Extract completion criteria for "${concept.name}":
- What makes a single ${concept.name} complete?
- What conditions must be met?

Return JSON: { "completionCriteria": ["criterion1", "criterion2", ...] }`;

    case 'phase':
      return `${baseContext}

Extract the natural order of phases:
- List the phases in their typical sequence
- What comes before what?

Return JSON: { "ordering": ["phase1", "phase2", ...] }`;

    case 'artifact':
      return `${baseContext}

Extract artifact formats:
- What formats do ${concept.synonyms.join(' / ')} take?
- File types, physical formats, etc.

Return JSON: { "formats": ["format1", "format2", ...] }`;

    case 'degradation':
      return `${baseContext}

Extract sources/symptoms of degradation:
- What causes ${concept.name}?
- What are the warning signs?

Return JSON: { "sources": ["source1", "source2", ...] }`;

    case 'verification':
      return `${baseContext}

Extract verification methods:
- How do you verify ${concept.name}?
- How often does verification happen?

Return JSON: { "methods": ["method1", "method2"], "frequency": "description" }`;

    case 'project':
      // Project doesn't have additional fields
      return null;

    default:
      return null;
  }
}

/**
 * Extracts synonyms for a concept from conversation messages
 *
 * @param conceptName - The domain-specific term to find synonyms for
 * @param messages - Conversation messages
 * @returns Array of synonym strings
 */
export function extractSynonyms(conceptName: string, messages: Message[]): string[] {
  const synonyms: string[] = [];
  const lowerConcept = conceptName.toLowerCase();

  for (const message of messages) {
    if (message.role !== 'user') continue;

    // Look for patterns like "we call it X", "also known as X", "X or Y"
    const patterns = [
      new RegExp(`${lowerConcept} (?:is also known as|or|sometimes called) ([\\w]+)`, 'gi'),
      new RegExp(`(?:we call|we say|we refer to) (?:it|them) (?:as )?([\\w]+) (?:instead of|rather than)? ${lowerConcept}`, 'gi'),
      new RegExp(`${lowerConcept}, (?:also )?called ([\\w]+)`, 'gi')
    ];

    for (const pattern of patterns) {
      const matches = message.content.matchAll(pattern);
      for (const match of matches) {
        if (match[1] && match[1].toLowerCase() !== lowerConcept) {
          const synonym = match[1].toLowerCase();
          if (!synonyms.includes(synonym)) {
            synonyms.push(synonym);
          }
        }
      }
    }
  }

  return synonyms;
}

/**
 * Creates an empty partial IR for initialization
 */
function emptyPartialIR(): PartialDomainModelIR {
  return {
    meta: {
      domainName: '',
      generatedAt: new Date(),
      schemaVersion: '1.0.0'
    },
    concepts: {},
    examples: []
  };
}

/**
 * Validates if a concept hint has sufficient confidence for mapping
 *
 * @param hint - The concept hint to validate
 * @returns True if confidence meets threshold
 */
export function hasSufficientConfidence(hint: ConceptHint): boolean {
  return hint.confidence >= CONFIDENCE_THRESHOLD;
}

/**
 * Combines multiple concept hints for the same universal
 * Resolves conflicts by taking the highest confidence option
 *
 * @param hints - Array of hints for the same concept
 * @returns Combined concept hint
 */
export function combineConceptHints(hints: ConceptHint[]): ConceptHint | null {
  if (hints.length === 0) return null;

  // Sort by confidence descending
  const sorted = [...hints].sort((a, b) => b.confidence - a.confidence);

  // Start with highest confidence hint
  const combined: ConceptHint = { ...sorted[0] };

  // Merge synonyms from all hints
  const synonymSet = new Set(combined.synonyms);
  for (const hint of sorted.slice(1)) {
    hint.synonyms.forEach((s) => synonymSet.add(s));
  }
  combined.synonyms = Array.from(synonymSet);

  return combined;
}

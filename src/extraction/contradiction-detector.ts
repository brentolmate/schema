/**
 * Contradiction Detector - Detects inconsistencies in conversation
 *
 * Identifies three types of contradictions:
 * - Direct: "Earlier said X, now says not-X"
 * - Implicit: "Earlier implied X, now implies not-X"
 * - Terminology: "Earlier defined term as X, now uses differently"
 */

import Anthropic from '@anthropic-ai/sdk';
import type { Message, Contradiction, ConversationState, InterviewPhase } from '../interview/types.js';

/**
 * Default model for contradiction detection
 */
const DEFAULT_MODEL = 'claude-3-5-sonnet-20241022';

/**
 * System prompt for contradiction detection
 */
const CONTRADICTION_SYSTEM_PROMPT = `You are a contradiction detection assistant. Analyze the conversation for contradictions between statements.

Contradiction types:
- direct: Explicitly says the opposite of an earlier statement
- implicit: Implies something that contradicts an earlier implication
- terminology: Uses a term differently than previously defined

Return ONLY a JSON array of contradictions. Format:
[
  {
    "type": "direct|implicit|terminology",
    "earlierStatement": "exact quote or paraphrase",
    "newerStatement": "exact quote or paraphrase",
    "concept": "optional concept name if applicable"
  }
]`;

/**
 * Detects contradictions in conversation history using LLM
 *
 * @param messages - Conversation history to analyze
 * @returns Array of detected contradictions
 */
export async function detectContradictions(messages: Message[]): Promise<Contradiction[]> {
  if (messages.length < 2) {
    return [];
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    console.warn('ANTHROPIC_API_KEY not set, skipping contradiction detection');
    return [];
  }

  const client = new Anthropic({ apiKey });

  const conversationText = formatMessagesForAnalysis(messages);

  try {
    const response = await client.messages.create({
      model: DEFAULT_MODEL,
      max_tokens: 2048,
      temperature: 0.2,
      system: CONTRADICTION_SYSTEM_PROMPT,
      messages: [
        {
          role: 'user',
          content: `Analyze this conversation for contradictions:\n\n${conversationText}`
        }
      ]
    });

    return parseContradictionResponse(response);
  } catch (error) {
    // Don't fail interview on contradiction detection errors
    console.warn('Contradiction detection failed:', error);
    return [];
  }
}

/**
 * Flags a contradiction in the conversation state
 * Adds the contradiction and potentially updates phase
 *
 * @param state - Current conversation state
 * @param contradiction - Contradiction to flag
 * @returns Updated conversation state
 */
export function flagContradiction(
  state: ConversationState,
  contradiction: Contradiction
): ConversationState {
  const newState: ConversationState = {
    ...state,
    contradictions: [...state.contradictions, contradiction]
  };

  // Update phase to 'confirming' if critical contradiction found
  // Critical contradictions are direct contradictions about core concepts
  const isCritical = contradiction.type === 'direct' && contradiction.concept;

  if (isCritical && state.phase !== 'confirming') {
    newState.phase = 'confirming';
  }

  return newState;
}

/**
 * Formats a contradiction into a user-friendly warning message
 *
 * @param contradiction - The contradiction to format
 * @returns User-friendly warning message
 */
export function formatContradictionWarning(contradiction: Contradiction): string {
  const { type, earlierStatement, newerStatement, concept } = contradiction;

  const conceptPrefix = concept ? `Regarding "${concept}": ` : '';

  switch (type) {
    case 'direct':
      return `${conceptPrefix}Earlier you said "${earlierStatement}", but now you're saying "${newerStatement}". These seem to contradict each other. Help me understand the difference.`;

    case 'implicit':
      return `${conceptPrefix}I'm detecting a potential inconsistency. Earlier you mentioned "${earlierStatement}", but now you're saying "${newerStatement}". Can you clarify how these fit together?`;

    case 'terminology':
      return `${conceptPrefix}I'm confused about terminology. Earlier you defined this as "${earlierStatement}", but now you're using it to mean "${newerStatement}". Which is correct?`;

    default:
      return `Earlier you said "${earlierStatement}", but now you're saying "${newerStatement}". Help me understand the difference.`;
  }
}

/**
 * Resolves a contradiction by removing it from state and adding clarification
 *
 * @param state - Current conversation state
 * @param resolution - User's clarification/resolution text
 * @param contradictionIndex - Index of contradiction to resolve
 * @returns Updated conversation state with contradiction removed
 */
export function resolveContradiction(
  state: ConversationState,
  resolution: string,
  contradictionIndex: number
): ConversationState {
  // Remove the resolved contradiction
  const newContradictions = state.contradictions.filter((_, i) => i !== contradictionIndex);

  // Add clarification message to history
  const clarificationMessage: Message = {
    role: 'user',
    content: `[Clarification: ${resolution}]`,
    timestamp: new Date()
  };

  const newState: ConversationState = {
    ...state,
    contradictions: newContradictions,
    messages: [...state.messages, clarificationMessage]
  };

  // Return to previous phase if no more critical contradictions
  const hasCriticalContradictions = newContradictions.some(
    (c) => c.type === 'direct' && c.concept
  );

  if (!hasCriticalContradictions && state.phase === 'confirming') {
    // Determine what phase to return to based on state
    newState.phase = determineReturnPhase(state);
  }

  return newState;
}

/**
 * Batch resolves multiple contradictions
 *
 * @param state - Current conversation state
 * @param resolutions - Map of contradiction index to resolution text
 * @returns Updated conversation state
 */
export function resolveMultipleContradictions(
  state: ConversationState,
  resolutions: Map<number, string>
): ConversationState {
  let updatedState = state;

  // Sort indices in descending order to avoid index shifting issues
  const indices = Array.from(resolutions.keys()).sort((a, b) => b - a);

  for (const index of indices) {
    const resolution = resolutions.get(index);
    if (resolution) {
      updatedState = resolveContradiction(updatedState, resolution, index);
    }
  }

  return updatedState;
}

/**
 * Checks if a new message contradicts existing extracted concepts
 *
 * @param newMessage - The new message to check
 * @param state - Current conversation state
 * @returns Array of new contradictions found
 */
export async function checkNewContradictions(
  newMessage: string,
  state: ConversationState
): Promise<Contradiction[]> {
  const testMessage: Message = {
    role: 'user',
    content: newMessage,
    timestamp: new Date()
  };

  const testMessages = [...state.messages, testMessage];

  const allContradictions = await detectContradictions(testMessages);

  // Return only new contradictions (not already in state)
  const existingKeys = state.contradictions.map((c) => JSON.stringify(c));
  const newContradictions = allContradictions.filter(
    (c) => !existingKeys.includes(JSON.stringify(c))
  );

  return newContradictions;
}

/**
 * Gets all contradictions for a specific concept
 *
 * @param state - Current conversation state
 * @param conceptName - Name of the concept to filter by
 * @returns Contradictions related to the concept
 */
export function getContradictionsForConcept(
  state: ConversationState,
  conceptName: string
): Contradiction[] {
  return state.contradictions.filter((c) => c.concept === conceptName);
}

/**
 * Gets contradictions by type
 *
 * @param state - Current conversation state
 * @param type - Type of contradiction to filter by
 * @returns Contradictions of the specified type
 */
export function getContradictionsByType(
  state: ConversationState,
  type: Contradiction['type']
): Contradiction[] {
  return state.contradictions.filter((c) => c.type === type);
}

/**
 * Determines if state has critical contradictions that should block progress
 *
 * @param state - Current conversation state
 * @returns True if critical contradictions exist
 */
export function hasCriticalContradictions(state: ConversationState): boolean {
  return state.contradictions.some((c) => c.type === 'direct' && !!c.concept);
}

/**
 * Formats messages for LLM analysis
 */
function formatMessagesForAnalysis(messages: Message[]): string {
  return messages
    .map((m) => {
      const timestamp = m.timestamp.toISOString();
      return `[${timestamp}] ${m.role}: ${m.content}`;
    })
    .join('\n\n');
}

/**
 * Parses LLM response into Contradiction[]
 */
function parseContradictionResponse(response: Anthropic.Messages.Message): Contradiction[] {
  const content = response.content[0];
  if (content.type !== 'text') {
    return [];
  }

  const jsonMatch = content.text.match(/\[[\s\S]*\]/);
  if (!jsonMatch) {
    return [];
  }

  try {
    const parsed = JSON.parse(jsonMatch[0]);

    // Validate structure
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter((item): item is Contradiction => {
      return (
        typeof item === 'object' &&
        item !== null &&
        typeof item.type === 'string' &&
        typeof item.earlierStatement === 'string' &&
        typeof item.newerStatement === 'string' &&
        ['direct', 'implicit', 'terminology'].includes(item.type)
      );
    });
  } catch {
    return [];
  }
}

/**
 * Determines appropriate phase to return to after resolving contradictions
 */
function determineReturnPhase(state: ConversationState): InterviewPhase {
  const { extractedModel } = state;

  // Check how many concepts have been extracted
  const conceptCount = Object.keys(extractedModel.concepts || {}).length;

  // If very few concepts, go back to exploring
  if (conceptCount < 3) {
    return 'exploring';
  }

  // If some concepts but missing key ones, go to probing
  const allConcepts = ['project', 'unit', 'phase', 'artifact', 'degradation', 'verification'];
  const missingConcepts = allConcepts.filter((c) => !extractedModel.concepts?.[c as keyof typeof extractedModel.concepts]);

  if (missingConcepts.length > 2) {
    return 'probing';
  }

  // Otherwise go back to exploring
  return 'exploring';
}

/**
 * Creates a summary of all contradictions for display
 *
 * @param state - Current conversation state
 * @returns Formatted summary of contradictions
 */
export function summarizeContradictions(state: ConversationState): string {
  if (state.contradictions.length === 0) {
    return 'No contradictions detected.';
  }

  const byType: Record<string, Contradiction[]> = {
    direct: getContradictionsByType(state, 'direct'),
    implicit: getContradictionsByType(state, 'implicit'),
    terminology: getContradictionsByType(state, 'terminology')
  };

  const lines: string[] = [`Found ${state.contradictions.length} contradiction(s):\n`];

  if (byType.direct.length > 0) {
    lines.push('Direct contradictions:');
    byType.direct.forEach((c, i) => {
      lines.push(`  ${i + 1}. ${formatContradictionWarning(c)}`);
    });
    lines.push('');
  }

  if (byType.implicit.length > 0) {
    lines.push('Potential inconsistencies:');
    byType.implicit.forEach((c, i) => {
      lines.push(`  ${i + 1}. ${formatContradictionWarning(c)}`);
    });
    lines.push('');
  }

  if (byType.terminology.length > 0) {
    lines.push('Terminology conflicts:');
    byType.terminology.forEach((c, i) => {
      lines.push(`  ${i + 1}. ${formatContradictionWarning(c)}`);
    });
  }

  return lines.join('\n');
}

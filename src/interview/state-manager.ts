/**
 * Conversation state manager for interview system
 * Provides immutable state management for multi-turn conversations
 */

import type {
  ConversationState,
  InterviewPhase,
  Message,
  PartialDomainModelIR,
  DomainModelIR,
  Contradiction
} from './types.js';

/**
 * Valid phase transitions for the interview state machine
 * Maps each phase to the phases it can transition to
 */
const VALID_TRANSITIONS: Record<InterviewPhase, InterviewPhase[]> = {
  opening: ['exploring'],
  exploring: ['probing', 'confirming', 'opening'],
  probing: ['exploring', 'confirming'],
  confirming: ['exploring', 'complete' as const],
  complete: [] // Terminal state
};

/**
 * Creates an initial conversation state
 * @param domainName - Optional domain name to pre-populate
 * @returns New ConversationState with initial values
 */
export function createInitialState(domainName?: string): ConversationState {
  const now = new Date();
  return {
    phase: 'opening',
    messages: [],
    extractedModel: {
      meta: {
        domainName: domainName ?? '',
        generatedAt: now,
        schemaVersion: '1.0.0'
      },
      concepts: {},
      examples: []
    },
    contradictions: []
  };
}

/**
 * Adds a message to the conversation state (immutable)
 * @param state - Current conversation state
 * @param message - Message to add
 * @returns New ConversationState with message appended
 */
export function addMessage(
  state: ConversationState,
  message: Message
): ConversationState {
  // Create new state with spread to preserve immutability
  return {
    ...state,
    messages: [...state.messages, { ...message }],
    // Update timestamp if this is the latest message
    ...(state.messages.length === 0 ? {} : {})
  };
}

/**
 * Updates the interview phase with validation
 * @param state - Current conversation state
 * @param newPhase - Phase to transition to
 * @returns New ConversationState with updated phase
 * @throws Error if transition is invalid
 */
export function updatePhase(
  state: ConversationState,
  newPhase: InterviewPhase
): ConversationState {
  const currentPhase = state.phase;

  // Allow same phase (no-op)
  if (currentPhase === newPhase) {
    return state;
  }

  // Validate transition
  const allowedPhases = VALID_TRANSITIONS[currentPhase];
  if (!allowedPhases.includes(newPhase)) {
    throw new Error(
      `Invalid phase transition: '${currentPhase}' -> '${newPhase}'. ` +
      `Allowed transitions from '${currentPhase}': ${allowedPhases.join(', ')}`
    );
  }

  return {
    ...state,
    phase: newPhase
  };
}

/**
 * Deep merges updates into the extracted model
 * @param state - Current conversation state
 * @param updates - Partial updates to merge into extractedModel
 * @returns New ConversationState with merged extracted model
 */
export function updateExtractedModel(
  state: ConversationState,
  updates: PartialDomainModelIR
): ConversationState {
  return {
    ...state,
    extractedModel: deepMerge(
      state.extractedModel,
      updates
    ) as PartialDomainModelIR
  };
}

/**
 * Adds a contradiction to the state (with duplicate prevention)
 * @param state - Current conversation state
 * @param contradiction - Contradiction to add
 * @returns New ConversationState with contradiction added if not duplicate
 */
export function addContradiction(
  state: ConversationState,
  contradiction: Contradiction
): ConversationState {
  // Check for duplicate contradictions
  const isDuplicate = state.contradictions.some(
    (existing) =>
      existing.type === contradiction.type &&
      existing.earlierStatement === contradiction.earlierStatement &&
      existing.newerStatement === contradiction.newerStatement &&
      existing.concept === contradiction.concept
  );

  if (isDuplicate) {
    return state;
  }

  return {
    ...state,
    contradictions: [...state.contradictions, { ...contradiction }]
  };
}

/**
 * Sets or updates the active conversation thread
 * @param state - Current conversation state
 * @param thread - Thread identifier or undefined to clear
 * @returns New ConversationState with updated active thread
 */
export function setActiveThread(
  state: ConversationState,
  thread: string | undefined
): ConversationState {
  return {
    ...state,
    activeThread: thread
  };
}

/**
 * Gets the current count of messages by role
 * @param state - Current conversation state
 * @returns Object with message counts per role
 */
export function getMessageCounts(state: ConversationState): Record<string, number> {
  return state.messages.reduce(
    (counts, message) => {
      counts[message.role] = (counts[message.role] ?? 0) + 1;
      return counts;
    },
    {} as Record<string, number>
  );
}

/**
 * Updates only the concepts portion of the extracted model
 * @param state - Current conversation state
 * @param conceptUpdates - Partial concepts to merge
 * @returns New ConversationState with updated concepts
 */
export function updateConcepts(
  state: ConversationState,
  conceptUpdates: Partial<DomainModelIR['concepts']>
): ConversationState {
  const existingConcepts = state.extractedModel?.concepts ?? {};
  const mergedConcepts = { ...existingConcepts, ...conceptUpdates };

  return {
    ...state,
    extractedModel: {
      ...state.extractedModel,
      concepts: mergedConcepts
    }
  };
}

/**
 * Checks if all universal concepts have been extracted
 * @param state - Current conversation state
 * @returns True if all 6 concepts are present in extracted model
 */
export function hasAllConcepts(state: ConversationState): boolean {
  const concepts = state.extractedModel?.concepts;
  if (!concepts) return false;

  const universalConcepts = ['project', 'unit', 'phase', 'artifact', 'degradation', 'verification'];
  return universalConcepts.every((concept) =>
    concepts[concept as keyof typeof concepts] !== undefined
  );
}

/**
 * Deep merge utility for objects
 * Merges nested objects recursively
 */
function deepMerge<T extends Record<string, unknown>>(target: T, source: Partial<T>): T {
  const result = { ...target };

  for (const key in source) {
    const sourceValue = source[key];
    const targetValue = result[key];

    if (
      sourceValue &&
      typeof sourceValue === 'object' &&
      !Array.isArray(sourceValue) &&
      targetValue &&
      typeof targetValue === 'object' &&
      !Array.isArray(targetValue)
    ) {
      result[key] = deepMerge(
        targetValue as Record<string, unknown>,
        sourceValue as Partial<Record<string, unknown>>
      ) as T[Extract<keyof T, string>];
    } else if (sourceValue !== undefined) {
      result[key] = sourceValue as T[Extract<keyof T, string>];
    }
  }

  return result;
}

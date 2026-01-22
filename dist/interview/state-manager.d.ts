/**
 * Conversation state manager for interview system
 * Provides immutable state management for multi-turn conversations
 */
import type { ConversationState, InterviewPhase, Message, PartialDomainModelIR, DomainModelIR, Contradiction } from './types.js';
/**
 * Creates an initial conversation state
 * @param domainName - Optional domain name to pre-populate
 * @returns New ConversationState with initial values
 */
export declare function createInitialState(domainName?: string): ConversationState;
/**
 * Adds a message to the conversation state (immutable)
 * @param state - Current conversation state
 * @param message - Message to add
 * @returns New ConversationState with message appended
 */
export declare function addMessage(state: ConversationState, message: Message): ConversationState;
/**
 * Updates the interview phase with validation
 * @param state - Current conversation state
 * @param newPhase - Phase to transition to
 * @returns New ConversationState with updated phase
 * @throws Error if transition is invalid
 */
export declare function updatePhase(state: ConversationState, newPhase: InterviewPhase): ConversationState;
/**
 * Deep merges updates into the extracted model
 * @param state - Current conversation state
 * @param updates - Partial updates to merge into extractedModel
 * @returns New ConversationState with merged extracted model
 */
export declare function updateExtractedModel(state: ConversationState, updates: PartialDomainModelIR): ConversationState;
/**
 * Adds a contradiction to the state (with duplicate prevention)
 * @param state - Current conversation state
 * @param contradiction - Contradiction to add
 * @returns New ConversationState with contradiction added if not duplicate
 */
export declare function addContradiction(state: ConversationState, contradiction: Contradiction): ConversationState;
/**
 * Sets or updates the active conversation thread
 * @param state - Current conversation state
 * @param thread - Thread identifier or undefined to clear
 * @returns New ConversationState with updated active thread
 */
export declare function setActiveThread(state: ConversationState, thread: string | undefined): ConversationState;
/**
 * Gets the current count of messages by role
 * @param state - Current conversation state
 * @returns Object with message counts per role
 */
export declare function getMessageCounts(state: ConversationState): Record<string, number>;
/**
 * Updates only the concepts portion of the extracted model
 * @param state - Current conversation state
 * @param conceptUpdates - Partial concepts to merge
 * @returns New ConversationState with updated concepts
 */
export declare function updateConcepts(state: ConversationState, conceptUpdates: Partial<DomainModelIR['concepts']>): ConversationState;
/**
 * Checks if all universal concepts have been extracted
 * @param state - Current conversation state
 * @returns True if all 6 concepts are present in extracted model
 */
export declare function hasAllConcepts(state: ConversationState): boolean;
//# sourceMappingURL=state-manager.d.ts.map
/**
 * Contradiction Detector - Detects inconsistencies in conversation
 *
 * Identifies three types of contradictions:
 * - Direct: "Earlier said X, now says not-X"
 * - Implicit: "Earlier implied X, now implies not-X"
 * - Terminology: "Earlier defined term as X, now uses differently"
 */
import type { Message, Contradiction, ConversationState } from '../interview/types.js';
/**
 * Detects contradictions in conversation history using LLM
 *
 * @param messages - Conversation history to analyze
 * @returns Array of detected contradictions
 */
export declare function detectContradictions(messages: Message[]): Promise<Contradiction[]>;
/**
 * Flags a contradiction in the conversation state
 * Adds the contradiction and potentially updates phase
 *
 * @param state - Current conversation state
 * @param contradiction - Contradiction to flag
 * @returns Updated conversation state
 */
export declare function flagContradiction(state: ConversationState, contradiction: Contradiction): ConversationState;
/**
 * Formats a contradiction into a user-friendly warning message
 *
 * @param contradiction - The contradiction to format
 * @returns User-friendly warning message
 */
export declare function formatContradictionWarning(contradiction: Contradiction): string;
/**
 * Resolves a contradiction by removing it from state and adding clarification
 *
 * @param state - Current conversation state
 * @param resolution - User's clarification/resolution text
 * @param contradictionIndex - Index of contradiction to resolve
 * @returns Updated conversation state with contradiction removed
 */
export declare function resolveContradiction(state: ConversationState, resolution: string, contradictionIndex: number): ConversationState;
/**
 * Batch resolves multiple contradictions
 *
 * @param state - Current conversation state
 * @param resolutions - Map of contradiction index to resolution text
 * @returns Updated conversation state
 */
export declare function resolveMultipleContradictions(state: ConversationState, resolutions: Map<number, string>): ConversationState;
/**
 * Checks if a new message contradicts existing extracted concepts
 *
 * @param newMessage - The new message to check
 * @param state - Current conversation state
 * @returns Array of new contradictions found
 */
export declare function checkNewContradictions(newMessage: string, state: ConversationState): Promise<Contradiction[]>;
/**
 * Gets all contradictions for a specific concept
 *
 * @param state - Current conversation state
 * @param conceptName - Name of the concept to filter by
 * @returns Contradictions related to the concept
 */
export declare function getContradictionsForConcept(state: ConversationState, conceptName: string): Contradiction[];
/**
 * Gets contradictions by type
 *
 * @param state - Current conversation state
 * @param type - Type of contradiction to filter by
 * @returns Contradictions of the specified type
 */
export declare function getContradictionsByType(state: ConversationState, type: Contradiction['type']): Contradiction[];
/**
 * Determines if state has critical contradictions that should block progress
 *
 * @param state - Current conversation state
 * @returns True if critical contradictions exist
 */
export declare function hasCriticalContradictions(state: ConversationState): boolean;
/**
 * Creates a summary of all contradictions for display
 *
 * @param state - Current conversation state
 * @returns Formatted summary of contradictions
 */
export declare function summarizeContradictions(state: ConversationState): string;
//# sourceMappingURL=contradiction-detector.d.ts.map
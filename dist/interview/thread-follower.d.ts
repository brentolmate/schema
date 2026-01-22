/**
 * Thread follower for conversational interview
 * Analyzes responses and generates contextual follow-up questions
 */
import { type ConceptHint } from '../extraction/llm-client.js';
import type { ConversationState } from './types.js';
/**
 * Thread analysis result from response analysis
 */
export interface ThreadAnalysis {
    interestingBranches: string[];
    conceptsFound: ConceptHint[];
    suggestedFollowups: string[];
    confidence: number;
    shouldPursue: boolean;
}
/**
 * Configuration for thread follower behavior
 */
export interface ThreadFollowerConfig {
    maxFollowups?: number;
    confidenceThreshold?: number;
    prioritizeTrickyConcepts?: boolean;
}
/**
 * Analyzes user response for interesting threads and concepts
 * @param response - User's response text
 * @param state - Current conversation state
 * @param config - Optional configuration
 * @returns Thread analysis with branches, concepts, and follow-ups
 */
export declare function analyzeResponse(response: string, state: ConversationState, config?: ThreadFollowerConfig): Promise<ThreadAnalysis>;
/**
 * Generates follow-up questions based on conversation state
 * @param state - Current conversation state
 * @param config - Optional configuration
 * @returns Array of follow-up questions (3-5)
 */
export declare function generateFollowups(state: ConversationState, config?: ThreadFollowerConfig): Promise<string[]>;
/**
 * Determines if a thread should be pursued further
 * @param analysis - Thread analysis result
 * @param interestingBranches - Identified interesting branches
 * @param extractedConcepts - Currently extracted concepts
 * @returns True if thread should be pursued
 */
export declare function shouldPursueThread(analysis: ThreadAnalysis | {
    conceptsFound: ConceptHint[];
    suggestedFollowups: string[];
}, interestingBranches?: string[], extractedConcepts?: Record<string, unknown>): boolean;
/**
 * Selects the most relevant follow-up question
 * @param followups - Available follow-up questions
 * @param state - Current conversation state
 * @returns Selected follow-up question
 */
export declare function selectNextFollowup(followups: string[], state: ConversationState): string;
/**
 * Updates conversation state with new response
 * @param state - Current conversation state
 * @param userResponse - User's response
 * @returns Updated conversation state
 */
export declare function processResponse(state: ConversationState, userResponse: string): Promise<ConversationState>;
/**
 * Gets the current interview progress
 * @param state - Current conversation state
 * @returns Progress percentage (0-100)
 */
export declare function getInterviewProgress(state: ConversationState): number;
/**
 * Checks if interview is ready for confirmation
 * @param state - Current conversation state
 * @returns True if ready for confirmation phase
 */
export declare function isReadyForConfirmation(state: ConversationState): boolean;
//# sourceMappingURL=thread-follower.d.ts.map
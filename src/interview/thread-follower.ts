/**
 * Thread follower for conversational interview
 * Analyzes responses and generates contextual follow-up questions
 */

import { LLMClient, type ConceptHint } from '../extraction/llm-client.js';
import type { ConversationState, Message } from './types.js';
import { addMessage, updateConcepts, setActiveThread, updatePhase } from './state-manager.js';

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
 * Default configuration for thread follower
 */
const DEFAULT_CONFIG: Required<ThreadFollowerConfig> = {
  maxFollowups: 5,
  confidenceThreshold: 0.4,
  prioritizeTrickyConcepts: true
};

/**
 * Analyzes user response for interesting threads and concepts
 * @param response - User's response text
 * @param state - Current conversation state
 * @param config - Optional configuration
 * @returns Thread analysis with branches, concepts, and follow-ups
 */
export async function analyzeResponse(
  response: string,
  state: ConversationState,
  config: ThreadFollowerConfig = {}
): Promise<ThreadAnalysis> {
  const cfg = { ...DEFAULT_CONFIG, ...config };

  // Create a temporary message object
  const tempMessage: Message = {
    role: 'user',
    content: response,
    timestamp: new Date()
  };

  // Add temp message to conversation for analysis
  const messagesForAnalysis = [...state.messages, tempMessage];

  // Use LLM to analyze the response
  const client = new LLMClient();
  const analysisResult = await client.analyze(messagesForAnalysis);

  // Extract interesting branches from concepts found
  const interestingBranches = extractInterestingBranches(
    analysisResult.conceptsFound,
    state.extractedModel?.concepts
  );

  // Determine if we should pursue this thread
  const shouldPursue = shouldPursueThread(
    analysisResult,
    interestingBranches,
    state.extractedModel?.concepts
  );

  return {
    interestingBranches,
    conceptsFound: analysisResult.conceptsFound,
    suggestedFollowups: analysisResult.suggestedFollowups.slice(0, cfg.maxFollowups),
    confidence: analysisResult.confidence,
    shouldPursue
  };
}

/**
 * Generates follow-up questions based on conversation state
 * @param state - Current conversation state
 * @param config - Optional configuration
 * @returns Array of follow-up questions (3-5)
 */
export async function generateFollowups(
  state: ConversationState,
  config: ThreadFollowerConfig = {}
): Promise<string[]> {
  const cfg = { ...DEFAULT_CONFIG, ...config };

  const client = new LLMClient();
  const followups = await client.generateFollowups(
    state.messages,
    state.extractedModel
  );

  // If prioritizing tricky concepts, ensure degradation/verification are covered
  if (cfg.prioritizeTrickyConcepts) {
    const missingTricky = getMissingTrickyConcepts(state.extractedModel?.concepts);
    if (missingTricky.length > 0) {
      const trickyFollowups = generateTrickyConceptFollowups(missingTricky);
      // Insert at beginning or replace lower-priority questions
      return insertTrickyFollowups(followups, trickyFollowups, cfg.maxFollowups);
    }
  }

  return followups.slice(0, cfg.maxFollowups);
}

/**
 * Determines if a thread should be pursued further
 * @param analysis - Thread analysis result
 * @param interestingBranches - Identified interesting branches
 * @param extractedConcepts - Currently extracted concepts
 * @returns True if thread should be pursued
 */
export function shouldPursueThread(
  analysis: ThreadAnalysis | { conceptsFound: ConceptHint[]; suggestedFollowups: string[] },
  interestingBranches: string[] = [],
  extractedConcepts: Record<string, unknown> = {}
): boolean {
  // If there are interesting branches, pursue
  if (interestingBranches.length > 0) {
    return true;
  }

  // If new concepts were found that we don't have yet, pursue
  if (analysis.conceptsFound.length > 0) {
    const newConcepts = analysis.conceptsFound.filter(
      (c) => !extractedConcepts[c.concept]
    );
    if (newConcepts.length > 0) {
      return true;
    }
  }

  // If LLM suggested follow-ups, there's more to explore
  if (analysis.suggestedFollowups && analysis.suggestedFollowups.length > 0) {
    return true;
  }

  return false;
}

/**
 * Selects the most relevant follow-up question
 * @param followups - Available follow-up questions
 * @param state - Current conversation state
 * @returns Selected follow-up question
 */
export function selectNextFollowup(
  followups: string[],
  state: ConversationState
): string {
  if (followups.length === 0) {
    return getDefaultFollowup(state);
  }

  if (followups.length === 1) {
    return followups[0];
  }

  // Prioritize follow-ups that address missing concepts
  const missingConcepts = getMissingConcepts(state.extractedModel?.concepts);

  // Score each follow-up based on missing concepts
  const scored = followups.map((question) => ({
    question,
    score: scoreFollowupForMissingConcepts(question, missingConcepts)
  }));

  // Sort by score and return highest
  scored.sort((a, b) => b.score - a.score);

  // If top score is 0 (no missing concepts matched), return first follow-up
  return scored[0].score > 0 ? scored[0].question : followups[0];
}

/**
 * Updates conversation state with new response
 * @param state - Current conversation state
 * @param userResponse - User's response
 * @returns Updated conversation state
 */
export async function processResponse(
  state: ConversationState,
  userResponse: string
): Promise<ConversationState> {
  // Add user message
  let newState = addMessage(state, {
    role: 'user',
    content: userResponse,
    timestamp: new Date()
  });

  // Analyze response for concepts
  const analysis = await analyzeResponse(userResponse, newState);

  // Update extracted model with new concepts
  if (analysis.conceptsFound.length > 0) {
    const conceptUpdates = convertConceptsToUpdate(analysis.conceptsFound);
    newState = updateConcepts(newState, conceptUpdates);
  }

  // Set active thread if interesting branches found
  if (analysis.interestingBranches.length > 0) {
    newState = setActiveThread(newState, analysis.interestingBranches[0]);
  }

  // Advance phase if appropriate
  newState = maybeAdvancePhase(newState);

  return newState;
}

/**
 * Extracts interesting branches from concepts found
 */
function extractInterestingBranches(
  conceptsFound: ConceptHint[],
  extractedConcepts: Record<string, unknown> = {}
): string[] {
  const branches: string[] = [];

  for (const concept of conceptsFound) {
    // If this is a new concept, it's an interesting branch
    if (!extractedConcepts[concept.concept]) {
      branches.push(concept.concept);
    }

    // If concept has high confidence but we don't have synonyms yet, explore
    if (concept.confidence > 0.7 && concept.synonyms.length > 0) {
      const existing = extractedConcepts[concept.concept] as { synonyms?: string[] } | undefined;
      if (!existing?.synonyms || existing.synonyms.length === 0) {
        branches.push(`${concept.concept}-terminology`);
      }
    }
  }

  return branches;
}

/**
 * Gets missing tricky concepts (degradation, verification)
 */
function getMissingTrickyConcepts(
  concepts: Record<string, unknown> = {}
): string[] {
  const tricky = ['degradation', 'verification'];
  return tricky.filter((c) => !concepts[c]);
}

/**
 * Generates follow-ups specifically for tricky concepts
 */
function generateTrickyConceptFollowups(missing: string[]): string[] {
  const questions: string[] = [];

  if (missing.includes('degradation')) {
    questions.push(
      'Tell me about how work deteriorates or goes stale in this domain. What signals do you look for?'
    );
  }

  if (missing.includes('verification')) {
    questions.push(
      'How do you know when a piece of work is truly complete? What does "done" look like?'
    );
  }

  return questions;
}

/**
 * Inserts tricky concept follow-ups at appropriate positions
 */
function insertTrickyFollowups(
  followups: string[],
  trickyFollowups: string[],
  maxCount: number
): string[] {
  // Put tricky questions first, then fill with other follow-ups
  const result = [...trickyFollowups];

  for (const followup of followups) {
    if (result.length >= maxCount) break;
    // Avoid duplicates
    if (!result.some((existing) => existing.toLowerCase() === followup.toLowerCase())) {
      result.push(followup);
    }
  }

  return result;
}

/**
 * Gets all missing concepts
 */
function getMissingConcepts(
  concepts: Record<string, unknown> = {}
): string[] {
  const allConcepts = ['project', 'unit', 'phase', 'artifact', 'degradation', 'verification'];
  return allConcepts.filter((c) => !concepts[c]);
}

/**
 * Scores a follow-up question based on how well it addresses missing concepts
 */
function scoreFollowupForMissingConcepts(question: string, missingConcepts: string[]): number {
  const lowerQuestion = question.toLowerCase();
  let score = 0;

  const conceptKeywords: Record<string, string[]> = {
    project: ['project', 'whole', 'overall', 'entire', 'big picture'],
    unit: ['unit', 'piece', 'smallest', 'atomic', 'individual'],
    phase: ['phase', 'stage', 'step', 'process', 'workflow'],
    artifact: ['artifact', 'output', 'deliverable', 'file', 'document', 'produce'],
    degradation: ['degrade', 'deteriorate', 'rot', 'stale', 'decay', 'worsen'],
    verification: ['verify', 'check', 'confirm', 'test', 'validate', 'complete', 'done']
  };

  for (const concept of missingConcepts) {
    const keywords = conceptKeywords[concept] ?? [];
    for (const keyword of keywords) {
      if (lowerQuestion.includes(keyword)) {
        score += 1;
      }
    }
  }

  return score;
}

/**
 * Converts concept hints to update format
 */
function convertConceptsToUpdate(hints: ConceptHint[]): Record<string, unknown> {
  const updates: Record<string, unknown> = {};

  for (const hint of hints) {
    updates[hint.concept] = {
      name: hint.name,
      synonyms: hint.synonyms,
      description: hint.context
    };
  }

  return updates;
}

/**
 * Maybe advances the interview phase based on state
 */
function maybeAdvancePhase(state: ConversationState): ConversationState {
  const currentPhase = state.phase;
  const concepts = state.extractedModel?.concepts;
  const conceptCount = Object.keys(concepts ?? {}).length;

  // opening -> exploring after first substantive message
  if (currentPhase === 'opening' && state.messages.length >= 2) {
    return updatePhase(state, 'exploring');
  }

  // exploring -> probing when we have 3+ concepts
  if (currentPhase === 'exploring' && conceptCount >= 3) {
    return updatePhase(state, 'probing');
  }

  // probing -> confirming when we have 5+ concepts
  if (currentPhase === 'probing' && conceptCount >= 5) {
    return updatePhase(state, 'confirming');
  }

  return state;
}

/**
 * Gets a default follow-up question when none are available
 */
function getDefaultFollowup(state: ConversationState): string {
  const concepts = state.extractedModel?.concepts;
  const conceptCount = Object.keys(concepts ?? {}).length;

  if (conceptCount < 2) {
    return 'Tell me more about how you organize work in this domain.';
  }

  if (conceptCount < 4) {
    return 'What other aspects of this domain should I understand?';
  }

  return 'Is there anything else about how you work that I should know?';
}

/**
 * Gets the current interview progress
 * @param state - Current conversation state
 * @returns Progress percentage (0-100)
 */
export function getInterviewProgress(state: ConversationState): number {
  const concepts = state.extractedModel?.concepts;
  const conceptCount = Object.keys(concepts ?? {}).length;
  const totalConcepts = 6; // project, unit, phase, artifact, degradation, verification

  return Math.round((conceptCount / totalConcepts) * 100);
}

/**
 * Checks if interview is ready for confirmation
 * @param state - Current conversation state
 * @returns True if ready for confirmation phase
 */
export function isReadyForConfirmation(state: ConversationState): boolean {
  const concepts = state.extractedModel?.concepts;
  const conceptCount = Object.keys(concepts ?? {}).length;

  // Need at least 4 concepts before confirming
  if (conceptCount < 4) {
    return false;
  }

  // Should be in probing or later phase
  return state.phase === 'probing' || state.phase === 'confirming';
}

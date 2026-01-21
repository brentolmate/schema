/**
 * Interview module - Public API exports
 *
 * Provides a clean interface for the interview system including
 * orchestrator, state management, prompts, and types.
 */

// Main orchestrator
export { InterviewOrchestrator, runInterview } from './orchestrator.js';
export type { InterviewOrchestratorConfig } from './orchestrator.js';

// State management
export {
  createInitialState,
  addMessage,
  updatePhase,
  updateExtractedModel,
  addContradiction,
  setActiveThread,
  getMessageCounts,
  updateConcepts,
  hasAllConcepts
} from './state-manager.js';

// Prompts
export {
  askDomainName,
  askOpenEnded,
  askConfirm,
  showRunningSummary,
  askToRevise,
  selectConceptToRevise,
  askConceptRevision,
  showWelcome,
  showFarewell
} from './prompts.js';

// Thread following
export {
  analyzeResponse,
  generateFollowups,
  shouldPursueThread,
  selectNextFollowup,
  processResponse,
  getInterviewProgress,
  isReadyForConfirmation
} from './thread-follower.js';
export type { ThreadAnalysis, ThreadFollowerConfig } from './thread-follower.js';

// Types
export type {
  MessageRole,
  Message,
  BaseUniversalConcept,
  ProjectConcept,
  UnitConcept,
  PhaseConcept,
  ArtifactConcept,
  DegradationConcept,
  VerificationConcept,
  UniversalConcept,
  UniversalConcepts,
  DomainModelIR,
  PartialDomainModelIR,
  InterviewPhase,
  ContradictionType,
  Contradiction,
  ConversationState,
  StateTransition
} from './types.js';

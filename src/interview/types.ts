/**
 * Message types for conversational interview
 */

export type MessageRole = 'system' | 'assistant' | 'user';

export interface Message {
  role: MessageRole;
  content: string;
  timestamp: Date;
  conceptsExtracted?: string[];
}

/**
 * Universal concept type - domain-specific terminology mapping
 * Each of the 6 universal concepts follows this structure
 */
export interface UniversalConcept {
  name: string;
  synonyms: string[];
  description?: string;
}

/**
 * Domain Model Intermediate Representation
 * The output of the interview process, capturing all extracted concepts
 */
export interface DomainModelIR {
  meta: {
    domainName: string;
    generatedAt: Date;
    schemaVersion: string;
  };
  concepts: {
    project: UniversalConcept;
    unit: UniversalConcept;
    phase: UniversalConcept;
    artifact: UniversalConcept;
    degradation: UniversalConcept;
    verification: UniversalConcept;
  };
  examples: string[];
}

/**
 * Partial IR for incremental extraction during interview
 * Allows concepts to be partially defined
 */
export type PartialDomainModelIR = Omit<DomainModelIR, 'concepts'> & {
  concepts: Partial<DomainModelIR['concepts']>;
};

/**
 * Interview phase states
 */
export type InterviewPhase = 'opening' | 'exploring' | 'probing' | 'confirming' | 'complete';

/**
 * Contradiction types for inconsistency detection
 */
export type ContradictionType = 'direct' | 'implicit' | 'terminology';

/**
 * Detected contradiction between statements
 */
export interface Contradiction {
  type: ContradictionType;
  earlierStatement: string;
  newerStatement: string;
  concept?: string;
}

/**
 * Complete conversation state during interview
 */
export interface ConversationState {
  phase: InterviewPhase;
  messages: Message[];
  extractedModel: PartialDomainModelIR;
  activeThread?: string;
  contradictions: Contradiction[];
}

/**
 * State transition options for phase changes
 */
export interface StateTransition {
  from: InterviewPhase;
  to: InterviewPhase;
  trigger: 'user_action' | 'system_decision' | 'contradiction_detected';
}

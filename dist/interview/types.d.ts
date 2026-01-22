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
 * Base universal concept structure
 */
export interface BaseUniversalConcept {
    name: string;
    synonyms: string[];
    description?: string;
}
/**
 * Project concept: Container for work (repository, book, album, etc.)
 */
export interface ProjectConcept extends BaseUniversalConcept {
}
/**
 * Unit concept: Atomic work piece (function, scene, song, etc.)
 */
export interface UnitConcept extends BaseUniversalConcept {
    completionCriteria?: string[];
}
/**
 * Phase concept: Natural workflow stage (development, editing, mixing, etc.)
 */
export interface PhaseConcept extends BaseUniversalConcept {
    ordering?: string[];
}
/**
 * Artifact concept: Persistent output (commit, draft, recording, etc.)
 */
export interface ArtifactConcept extends BaseUniversalConcept {
    formats?: string[];
}
/**
 * Degradation concept: What rots over time (bugs, staleness, fatigue, etc.)
 */
export interface DegradationConcept extends BaseUniversalConcept {
    sources?: string[];
}
/**
 * Verification concept: How you know it's right (tests, review, listening, etc.)
 */
export interface VerificationConcept extends BaseUniversalConcept {
    methods?: string[];
    frequency?: string;
}
/**
 * Universal concept type - domain-specific terminology mapping
 * Each of the 6 universal concepts follows this structure
 */
export type UniversalConcept = ProjectConcept | UnitConcept | PhaseConcept | ArtifactConcept | DegradationConcept | VerificationConcept;
/**
 * The 6 universal concepts structure
 * Represents all concepts together for convenience
 */
export interface UniversalConcepts {
    project: ProjectConcept;
    unit: UnitConcept;
    phase: PhaseConcept;
    artifact: ArtifactConcept;
    degradation: DegradationConcept;
    verification: VerificationConcept;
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
    concepts: UniversalConcepts;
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
//# sourceMappingURL=types.d.ts.map
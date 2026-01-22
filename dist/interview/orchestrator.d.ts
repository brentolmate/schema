/**
 * Interview Orchestrator - Main interview loop coordination
 *
 * Coordinates the multi-phase interview flow from opening to confirmation.
 * Manages state transitions, concept extraction, and user interaction.
 */
import type { DomainModelIR } from './types.js';
/**
 * Configuration for interview orchestrator
 */
export interface InterviewOrchestratorConfig {
    maxTurns?: number;
    showProgressEvery?: number;
    allowEarlyExit?: boolean;
}
/**
 * Interview Orchestrator - Main class for conducting domain modeling interviews
 */
export declare class InterviewOrchestrator {
    private config;
    constructor(_projectDir: string, config?: InterviewOrchestratorConfig);
    /**
     * Runs the complete interview flow
     *
     * @param domainName - Optional domain name to start with
     * @returns Promise resolving to complete Domain Model IR
     */
    run(domainName?: string): Promise<DomainModelIR>;
    /**
     * Main interview loop - handles phase transitions and user interaction
     *
     * @param state - Current conversation state
     * @returns Promise resolving to final conversation state
     */
    private interviewLoop;
    /**
     * Opening phase - Gets initial domain description
     *
     * @param state - Current conversation state
     * @returns Promise resolving to updated state
     */
    private runOpeningPhase;
    /**
     * Exploring phase - Follow-up questions based on user responses
     *
     * @param state - Current conversation state
     * @returns Promise resolving to updated state
     */
    private runExploringPhase;
    /**
     * Probing phase - Direct questions for missing concepts
     *
     * @param state - Current conversation state
     * @returns Promise resolving to updated state
     */
    private runProbingPhase;
    /**
     * Confirming phase - Shows extracted model and asks for confirmation
     *
     * @param state - Current conversation state
     * @returns Promise resolving to updated state
     */
    private runConfirmingPhase;
    /**
     * Checks for contradictions in the conversation
     *
     * @param state - Current conversation state
     * @returns Promise resolving to updated state with any contradictions added
     */
    private checkContradictions;
    /**
     * Handles user revision of concepts
     *
     * @param state - Current conversation state
     * @returns Promise resolving to updated state
     */
    private handleRevision;
    /**
     * Generates an acknowledgment based on what was extracted
     *
     * @param state - Current conversation state
     * @returns Acknowledgment message
     */
    private generateAcknowledgment;
    /**
     * Shows the full extracted model to the user
     *
     * @param state - Current conversation state
     */
    private showExtractedModel;
    /**
     * Shows a single concept
     *
     * @param conceptName - Name of the concept
     * @param concept - The concept data
     */
    private showConcept;
    /**
     * Gets the domain name from user
     *
     * @returns Promise resolving to domain name
     */
    private getDomainName;
    /**
     * Gets a probing question for a specific missing concept
     *
     * @param conceptName - Name of the missing concept
     * @param state - Current conversation state
     * @returns Probing question string
     */
    private getProbingQuestion;
    /**
     * Gets missing concept names from the state
     *
     * @param state - Current conversation state
     * @returns Array of missing concept names
     */
    private getMissingConcepts;
    /**
     * Converts a conversation state to a full Domain Model IR
     *
     * @param state - Conversation state to convert
     * @returns Full Domain Model IR
     */
    private toFullIR;
}
/**
 * Factory function to create and run an interview
 *
 * @param projectDir - Project directory path
 * @param domainName - Optional domain name
 * @param config - Optional orchestrator configuration
 * @returns Promise resolving to complete Domain Model IR
 */
export declare function runInterview(projectDir: string, domainName?: string, config?: InterviewOrchestratorConfig): Promise<DomainModelIR>;
//# sourceMappingURL=orchestrator.d.ts.map
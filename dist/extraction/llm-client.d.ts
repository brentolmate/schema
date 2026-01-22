/**
 * LLM client wrapper for concept extraction and analysis
 * Provides structured API interaction with Anthropic Claude
 */
import type { Message, PartialDomainModelIR, Contradiction } from '../interview/types.js';
/**
 * Analysis result from LLM response analysis
 */
export interface AnalysisResult {
    conceptsFound: ConceptHint[];
    suggestedFollowups: string[];
    contradictions: Contradiction[];
    confidence: number;
}
/**
 * Hint about a concept mentioned in the conversation
 */
export interface ConceptHint {
    concept: 'project' | 'unit' | 'phase' | 'artifact' | 'degradation' | 'verification';
    name: string;
    synonyms: string[];
    context: string;
    confidence: number;
}
/**
 * Configuration for LLM client
 */
export interface LLMClientConfig {
    apiKey?: string;
    model?: string;
    maxTokens?: number;
    temperature?: number;
}
/**
 * LLM Client for interview analysis
 */
export declare class LLMClient {
    private client;
    private model;
    private maxTokens;
    private temperature;
    constructor(config?: LLMClientConfig);
    /**
     * Analyzes conversation messages for concepts, follow-ups, and contradictions
     * @param messages - Conversation history
     * @param prompt - Additional context for analysis
     * @returns Analysis result with concepts, follow-ups, and contradictions
     */
    analyze(messages: Message[], prompt?: string): Promise<AnalysisResult>;
    /**
     * Extracts domain concepts from user text
     * @param text - User's response text
     * @param previousConcepts - Previously extracted concepts for context
     * @returns Partial domain model IR with extracted concepts
     */
    extractConcepts(text: string, previousConcepts: PartialDomainModelIR): Promise<PartialDomainModelIR>;
    /**
     * Detects contradictions in conversation history
     * @param messages - Conversation history to analyze
     * @returns Array of detected contradictions
     */
    detectContradictions(messages: Message[]): Promise<Contradiction[]>;
    /**
     * Generates follow-up questions based on conversation state
     * @param messages - Conversation history
     * @param extractedConcepts - Concepts already extracted
     * @returns Array of suggested follow-up questions
     */
    generateFollowups(messages: Message[], extractedConcepts: PartialDomainModelIR): Promise<string[]>;
    /**
     * Builds system prompt for analysis
     */
    private buildAnalysisSystemPrompt;
    /**
     * Builds system prompt for concept extraction
     */
    private buildExtractionSystemPrompt;
    /**
     * Builds system prompt for follow-up generation
     */
    private buildFollowupSystemPrompt;
    /**
     * Formats messages for LLM analysis
     */
    private formatMessagesForAnalysis;
    /**
     * Parses LLM response into AnalysisResult
     */
    private parseAnalysisResponse;
    /**
     * Parses LLM response into PartialDomainModelIR
     */
    private parseExtractionResponse;
    /**
     * Parses LLM response into Contradiction[]
     */
    private parseContradictionResponse;
    /**
     * Parses LLM response into follow-up questions array
     */
    private parseFollowupResponse;
    /**
     * Gets missing concepts from extracted model
     */
    private getMissingConcepts;
    /**
     * Returns default follow-up questions when LLM fails
     */
    private getDefaultFollowups;
}
/**
 * Creates a default LLM client instance
 */
export declare function createLLMClient(config?: LLMClientConfig): LLMClient;
/**
 * Analyzes conversation using default client
 */
export declare function analyzeConversation(messages: Message[], prompt?: string): Promise<AnalysisResult>;
/**
 * Extracts concepts from text using default client
 */
export declare function extractConceptsFromText(text: string, previousConcepts?: PartialDomainModelIR): Promise<PartialDomainModelIR>;
//# sourceMappingURL=llm-client.d.ts.map
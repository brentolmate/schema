/**
 * LLM-based content generators for domain-specific methodology content
 *
 * Uses existing LLMClient to generate verification criteria, agent prompts,
 * and degradation modeling using domain vocabulary from the Domain Model IR.
 */
import type { DomainModelIR } from '../../interview/types.js';
import { LLMClient } from '../../extraction/llm-client.js';
import type { VerificationCriteriaRaw, AgentContentRaw, DegradationContentRaw } from './prompts.js';
/**
 * Re-export prompt types for generator use
 */
export type { VerificationCriteriaRaw, AgentContentRaw, DegradationContentRaw };
/**
 * Phase names for agent content generation
 */
export type PhaseName = 'opening' | 'exploring' | 'probing' | 'confirming' | 'complete';
/**
 * Generated agent content structure
 */
export interface AgentContent {
    role: string;
    focus: string[];
    workflow: string[];
    verificationInstructions: string[];
}
/**
 * Generated degradation content structure
 */
export interface DegradationContent {
    indicators: string[];
    prevention: string[];
    remediation: string[];
}
/**
 * Content generation options
 */
export interface ContentGenerationOptions {
    llmClient?: LLMClient;
}
/**
 * Generates verification criteria using domain vocabulary
 *
 * @param ir - Domain Model IR with extracted concepts
 * @param client - LLM client instance (optional, uses default if not provided)
 * @returns Array of formatted verification criteria strings
 */
export declare function generateVerificationCriteria(ir: DomainModelIR, client?: LLMClient): Promise<string[]>;
/**
 * Generates agent content for a specific phase
 *
 * @param ir - Domain Model IR with extracted concepts
 * @param phaseName - Phase to generate agent content for
 * @param client - LLM client instance (optional, uses default if not provided)
 * @returns Agent content with role, focus, workflow, and verification instructions
 */
export declare function generateAgentContent(ir: DomainModelIR, phaseName: PhaseName, client?: LLMClient): Promise<AgentContent>;
/**
 * Generates degradation modeling content
 *
 * @param ir - Domain Model IR with extracted concepts
 * @param client - LLM client instance (optional, uses default if not provided)
 * @returns Degradation content with indicators, prevention, and remediation
 */
export declare function generateDegradationContent(ir: DomainModelIR, client?: LLMClient): Promise<DegradationContent>;
/**
 * Generates all content types in parallel
 *
 * @param ir - Domain Model IR with extracted concepts
 * @param client - LLM client instance (optional, uses default if not provided)
 * @returns Object containing all generated content
 */
export declare function generateAllContent(ir: DomainModelIR, client?: LLMClient): Promise<{
    verificationCriteria: string[];
    agentContent: Record<string, AgentContent>;
    degradationContent: DegradationContent;
}>;
//# sourceMappingURL=generators.d.ts.map
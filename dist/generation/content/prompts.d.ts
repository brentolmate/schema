/**
 * Prompt templates for domain-specific content generation
 *
 * Builds structured prompts that inject domain vocabulary from the
 * Domain Model IR to generate verification criteria, agent prompts,
 * and degradation modeling.
 */
import type { DomainModelIR, UniversalConcepts } from '../../interview/types.js';
/**
 * Prompt template structure
 */
export interface PromptTemplate {
    systemPrompt: string;
    outputSchema: Record<string, unknown>;
    temperature: number;
}
/**
 * Phase names for agent content generation
 */
export type PhaseName = 'opening' | 'exploring' | 'probing' | 'confirming' | 'complete';
/**
 * Raw verification criteria from LLM
 */
export interface VerificationCriteriaRaw {
    criteria: Array<{
        aspect: string;
        check: string;
        indicator?: string;
    }>;
}
/**
 * Raw agent content from LLM
 */
export interface AgentContentRaw {
    role: string;
    focus: string[];
    workflow: string[];
    verificationInstructions: string[];
}
/**
 * Raw degradation content from LLM
 */
export interface DegradationContentRaw {
    indicators: string[];
    prevention: string[];
    remediation: string[];
}
/**
 * Builds verification criteria prompt
 *
 * Generates a prompt requesting 5-7 specific, actionable verification criteria
 * using the domain's vocabulary from the verification and unit concepts.
 */
export declare function buildVerificationPrompt(ir: DomainModelIR): PromptTemplate;
/**
 * Builds agent content prompt for a specific phase
 *
 * Generates prompts for phase-specific agents including role description,
 * focus areas, workflow steps, and verification instructions.
 */
export declare function buildAgentPrompt(ir: DomainModelIR, phaseName: PhaseName): PromptTemplate;
/**
 * Builds degradation modeling prompt
 *
 * Generates prompts for understanding how work degrades over time,
 * including indicators, prevention strategies, and remediation approaches.
 */
export declare function buildDegradationPrompt(ir: DomainModelIR): PromptTemplate;
/**
 * Interpolates template variables with concept values
 *
 * Replaces {{variable}} placeholders in prompt templates with
 * actual values from the Domain Model IR.
 */
export declare function interpolateTemplate(template: string, concepts: UniversalConcepts, additionalContext?: Record<string, string>): string;
//# sourceMappingURL=prompts.d.ts.map
/**
 * Content generation module public API
 *
 * Provides clean interface for generating domain-specific methodology
 * content using LLM intelligence. Integrates prompt templates,
 * generators, and validation into a single entry point.
 */
import { LLMClient } from '../../extraction/llm-client.js';
import { generateAllContent, generateVerificationCriteria, generateAgentContent, generateDegradationContent } from './generators.js';
import { ContentValidator, validateWithFallback, validate, isValid, createValidator } from './validator.js';
import { buildVerificationPrompt, buildAgentPrompt, buildDegradationPrompt, interpolateTemplate } from './prompts.js';
/**
 * Generates domain-specific methodology content
 *
 * This is the main entry point for LLM-powered content generation.
 * It creates an LLM client, generates all content types in parallel,
 * and returns a structured result with metadata.
 *
 * @param ir - Domain Model IR with extracted concepts
 * @param options - Optional configuration including LLM client override
 * @returns Content generation result with all generated content
 *
 * @example
 * ```ts
 * import { generateDomainContent } from './content/index.js';
 * import { loadDomainModel } from '../../modeling/loader.js';
 *
 * const ir = await loadDomainModel('my-domain');
 * const content = await generateDomainContent(ir);
 *
 * console.log(content.verificationCriteria);
 * console.log(content.agentContent['exploring'].role);
 * console.log(content.degradationContent.indicators);
 * ```
 */
export async function generateDomainContent(ir, options) {
    // Create LLM client instance (allow override via options)
    const llmClient = options?.llmClient ?? new LLMClient();
    // Generate all content in parallel
    const content = await generateAllContent(ir, llmClient);
    // Return with metadata
    return {
        verificationCriteria: content.verificationCriteria,
        agentContent: content.agentContent,
        degradationContent: content.degradationContent,
        generatedAt: new Date()
    };
}
/**
 * Re-export generator functions for advanced usage
 */
export { generateVerificationCriteria, generateAgentContent, generateDegradationContent, generateAllContent };
/**
 * Re-export validator functions for advanced usage
 */
export { ContentValidator, validateWithFallback, validate, isValid, createValidator };
/**
 * Re-export prompt builders for advanced usage
 */
export { buildVerificationPrompt, buildAgentPrompt, buildDegradationPrompt, interpolateTemplate };
//# sourceMappingURL=index.js.map
/**
 * Content generation module public API
 *
 * Provides clean interface for generating domain-specific methodology
 * content using LLM intelligence. Integrates prompt templates,
 * generators, and validation into a single entry point.
 */

import type { DomainModelIR } from '../../interview/types.js';
import { LLMClient } from '../../extraction/llm-client.js';
import {
  generateAllContent,
  generateVerificationCriteria,
  generateAgentContent,
  generateDegradationContent,
  type AgentContent,
  type DegradationContent,
  type ContentGenerationOptions,
  type PhaseName
} from './generators.js';
import {
  ContentValidator,
  validateWithFallback,
  validate,
  isValid,
  createValidator,
  type OutputSchema,
  type ValidationResult
} from './validator.js';
import {
  buildVerificationPrompt,
  buildAgentPrompt,
  buildDegradationPrompt,
  interpolateTemplate,
  type PromptTemplate
} from './prompts.js';

/**
 * Re-export generator types
 */
export type {
  AgentContent,
  DegradationContent,
  ContentGenerationOptions,
  PhaseName
};

/**
 * Re-export validator types
 */
export type {
  OutputSchema,
  ValidationResult
};

/**
 * Re-export prompt types
 */
export type {
  PromptTemplate
};

/**
 * Content generation result interface
 *
 * Contains all generated content with metadata timestamp.
 */
export interface ContentGenerationResult {
  /** Domain-specific verification criteria */
  verificationCriteria: string[];
  /** Phase-specific agent content keyed by phase name */
  agentContent: Record<string, AgentContent>;
  /** Degradation modeling content */
  degradationContent: DegradationContent;
  /** When the content was generated */
  generatedAt: Date;
}

/**
 * Extended options for content generation
 */
export interface GenerateDomainContentOptions extends ContentGenerationOptions {
  /** Whether to validate output before returning (default: true) */
  validateOutput?: boolean;
}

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
export async function generateDomainContent(
  ir: DomainModelIR,
  options?: GenerateDomainContentOptions
): Promise<ContentGenerationResult> {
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
export {
  generateVerificationCriteria,
  generateAgentContent,
  generateDegradationContent,
  generateAllContent
};

/**
 * Re-export validator functions for advanced usage
 */
export {
  ContentValidator,
  validateWithFallback,
  validate,
  isValid,
  createValidator
};

/**
 * Re-export prompt builders for advanced usage
 */
export {
  buildVerificationPrompt,
  buildAgentPrompt,
  buildDegradationPrompt,
  interpolateTemplate
};

/**
 * Agent File Generator
 *
 * Generates SUBAGENT.md files from DomainModelIR using template rendering.
 * Creates one file per agent definition based on phase ordering.
 */
import type { DomainModelIR } from '../../interview/types.js';
import type { TemplateEngine } from '../engine.js';
import type { GenerationResult, EnrichedViewModel } from '../types.js';
/**
 * Generates SUBAGENT.md files for each phase/agent
 *
 * Process:
 * 1. Transform IR to ViewModel via toViewModel()
 * 2. Determine agents from phase ordering or use defaults
 * 3. For each agent:
 *    - Render template with agent-specific data
 *    - Validate output with validateAgentFrontmatter()
 *    - Write to agents subdirectory
 * 4. Return aggregated result with all generated files
 *
 * Uses error collection pattern: continues rendering all files
 * even if some fail validation.
 *
 * @param ir - Domain model intermediate representation
 * @param engine - Template engine instance
 * @param outputDir - Output directory path (agents will be in agents/ subdirectory)
 * @returns GenerationResult with success status and all generated file paths
 *
 * @example
 * const result = await generateAgentFiles(ir, engine, './output');
 * if (result.success) {
 *   console.log('Generated agents:', result.generated);
 * } else {
 *   console.error('Some agents failed:', result.errors);
 * }
 */
export declare function generateAgentFiles(ir: DomainModelIR, engine: TemplateEngine, outputDir: string): Promise<GenerationResult>;
/**
 * Generates SUBAGENT.md files with LLM-generated content
 *
 * Similar to generateAgentFiles but uses EnrichedViewModel with domain-specific
 * LLM-generated content for richer agent prompts.
 *
 * @param ir - Domain model intermediate representation
 * @param engine - Template engine instance
 * @param outputDir - Output directory path (agents will be in agents/ subdirectory)
 * @param enrichedViewModel - Enriched view model with LLM content
 * @returns GenerationResult with success status and all generated file paths
 */
export declare function generateAgentFilesWithContent(ir: DomainModelIR, engine: TemplateEngine, outputDir: string, enrichedViewModel: EnrichedViewModel): Promise<GenerationResult>;
//# sourceMappingURL=agent.d.ts.map
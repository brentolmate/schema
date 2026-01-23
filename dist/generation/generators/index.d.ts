/**
 * Generator Index
 *
 * Aggregates all generators and provides batch orchestration.
 * Single entry point for generating all methodology files.
 */
export { generateSkillFile } from './skill.js';
export { generateAgentFiles } from './agent.js';
export { generateHookFile } from './hook.js';
export { generateStateFiles } from './state.js';
export type { GenerationResult, GenerationError, TemplateData } from '../types.js';
export type { DomainModelIR } from '../../interview/types.js';
import type { DomainModelIR } from '../../interview/types.js';
import type { TemplateEngine } from '../engine.js';
import type { GenerationResult } from '../types.js';
import type { EnrichedViewModel } from '../types.js';
/**
 * Generates all methodology files from domain model
 *
 * Orchestrates all four generators in sequence:
 * 1. Skill files (SKILL.md)
 * 2. Agent files (agents/{name}.md)
 * 3. Hook configuration (hook.json)
 * 4. State documentation (PROJECT.md, STATE.md, ROADMAP.md, REQUIREMENTS.md, CONTEXT.md)
 *
 * Uses error collection pattern:
 * - Continues executing all generators even if some fail
 * - Collects all errors from all generators
 * - Returns aggregated result with all generated files and all errors
 *
 * @param ir - Domain model intermediate representation
 * @param engine - Template engine instance
 * @param outputDir - Base output directory path
 * @returns Aggregated GenerationResult with all files and errors
 *
 * @example
 * const result = await generateAll(ir, engine, './output/methodology');
 * if (result.success) {
 *   console.log(`Generated ${result.generated.length} files`);
 * } else {
 *   console.error(`Generated with ${result.errors.length} errors:`, result.errors);
 * }
 */
export declare function generateAll(ir: DomainModelIR, engine: TemplateEngine, outputDir: string): Promise<GenerationResult>;
/**
 * Generates files to subdirectories within output base
 *
 * Same as generateAll but allows specifying subdirectories for each type:
 * - skillsDir: SKILL.md output (default: outputDir)
 * - agentsDir: Agent files output (default: {outputDir}/agents)
 * - hooksDir: Hook file output (default: outputDir)
 * - stateDir: State files output (default: outputDir)
 *
 * @param ir - Domain model intermediate representation
 * @param engine - Template engine instance
 * @param outputDir - Base output directory path
 * @param options - Optional subdirectory overrides
 * @returns Aggregated GenerationResult with all files and errors
 */
export declare function generateAllWithOptions(ir: DomainModelIR, engine: TemplateEngine, outputDir: string, options?: {
    skillsDir?: string;
    agentsDir?: string;
    hooksDir?: string;
    stateDir?: string;
}): Promise<GenerationResult>;
/**
 * Generates all methodology files with LLM-generated content
 *
 * Similar to generateAll but uses EnrichedViewModel with domain-specific
 * LLM-generated content for richer output.
 *
 * @param ir - Domain model intermediate representation
 * @param engine - Template engine instance
 * @param outputDir - Base output directory path
 * @param enrichedViewModel - Enriched view model with LLM content
 * @returns Aggregated GenerationResult with all files and errors
 */
export declare function generateAllWithContent(ir: DomainModelIR, engine: TemplateEngine, outputDir: string, enrichedViewModel: EnrichedViewModel): Promise<GenerationResult>;
//# sourceMappingURL=index.d.ts.map
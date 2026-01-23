/**
 * State File Generator
 *
 * Generates project state documentation files from DomainModelIR.
 * Renders multiple templates (PROJECT.md, STATE.md, ROADMAP.md, REQUIREMENTS.md, CONTEXT.md).
 * Validates basic YAML structure for each file.
 */
import type { DomainModelIR } from '../../interview/types.js';
import type { TemplateEngine } from '../engine.js';
import type { GenerationResult, EnrichedViewModel } from '../types.js';
/**
 * Generates all state documentation files from domain model
 *
 * Process:
 * 1. Transform IR to ViewModel via toViewModel()
 * 2. For each state template:
 *    - Render template
 *    - Basic YAML validation (just parse, not strict schema check)
 *    - Write to output directory
 * 3. Collect all errors and continue on failure
 * 4. Return aggregated result with all generated file paths
 *
 * State files don't require strict validation - just ensure YAML is parseable.
 * Uses error collection pattern: continues rendering all files even if some fail.
 *
 * @param ir - Domain model intermediate representation
 * @param engine - Template engine instance
 * @param outputDir - Output directory path
 * @returns GenerationResult with success status and all generated file paths
 *
 * @example
 * const result = await generateStateFiles(ir, engine, './output');
 * if (result.success) {
 *   console.log('Generated state files:', result.generated);
 * } else {
 *   console.error('Some files failed:', result.errors);
 * }
 */
export declare function generateStateFiles(ir: DomainModelIR, engine: TemplateEngine, outputDir: string): Promise<GenerationResult>;
/**
 * Generates state files with LLM-generated content
 *
 * Similar to generateStateFiles but uses EnrichedViewModel with domain-specific
 * LLM-generated content for richer state documentation.
 *
 * @param ir - Domain model intermediate representation
 * @param engine - Template engine instance
 * @param outputDir - Output directory path
 * @param enrichedViewModel - Enriched view model with LLM content
 * @returns GenerationResult with success status and all generated file paths
 */
export declare function generateStateFilesWithContent(_ir: DomainModelIR, engine: TemplateEngine, outputDir: string, enrichedViewModel: EnrichedViewModel): Promise<GenerationResult>;
//# sourceMappingURL=state.d.ts.map
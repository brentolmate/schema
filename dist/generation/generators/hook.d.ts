/**
 * Hook File Generator
 *
 * Generates hook.json files from DomainModelIR using template rendering.
 * Validates JSON structure after rendering and writes to output directory.
 */
import type { DomainModelIR } from '../../interview/types.js';
import type { TemplateEngine } from '../engine.js';
import type { GenerationResult } from '../types.js';
/**
 * Generates a hook.json file from domain model
 *
 * Process:
 * 1. Transform IR to ViewModel via toViewModel()
 * 2. Render template using TemplateEngine
 * 3. Validate output with validateHookJson()
 * 4. Write to output directory if valid
 * 5. Return GenerationResult with file path and any errors
 *
 * @param ir - Domain model intermediate representation
 * @param engine - Template engine instance
 * @param outputDir - Output directory path
 * @returns GenerationResult with success status and generated file paths
 *
 * @example
 * const result = await generateHookFile(ir, engine, './output');
 * if (result.success) {
 *   console.log('Generated:', result.generated);
 * } else {
 *   console.error('Errors:', result.errors);
 * }
 */
export declare function generateHookFile(ir: DomainModelIR, engine: TemplateEngine, outputDir: string): Promise<GenerationResult>;
//# sourceMappingURL=hook.d.ts.map
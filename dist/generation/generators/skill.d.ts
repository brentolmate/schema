/**
 * Skill File Generator
 *
 * Generates SKILL.md files from DomainModelIR using template rendering.
 * Validates output after rendering and writes to output directory.
 */
import type { DomainModelIR } from '../../interview/types.js';
import type { TemplateEngine } from '../engine.js';
import type { GenerationResult } from '../types.js';
/**
 * Generates a SKILL.md file from domain model
 *
 * Process:
 * 1. Transform IR to ViewModel via toViewModel()
 * 2. Render template using TemplateEngine
 * 3. Validate output with validateSkillFrontmatter()
 * 4. Write to output directory if valid
 * 5. Return GenerationResult with file path and any errors
 *
 * @param ir - Domain model intermediate representation
 * @param engine - Template engine instance
 * @param outputDir - Output directory path
 * @returns GenerationResult with success status and generated file paths
 *
 * @example
 * const result = await generateSkillFile(ir, engine, './output');
 * if (result.success) {
 *   console.log('Generated:', result.generated);
 * } else {
 *   console.error('Errors:', result.errors);
 * }
 */
export declare function generateSkillFile(ir: DomainModelIR, engine: TemplateEngine, outputDir: string): Promise<GenerationResult>;
//# sourceMappingURL=skill.d.ts.map
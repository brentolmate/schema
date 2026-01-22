/**
 * Generator Index
 *
 * Aggregates all generators and provides batch orchestration.
 * Single entry point for generating all methodology files.
 */

// Re-export all generators
export { generateSkillFile } from './skill.js';
export { generateAgentFiles } from './agent.js';
export { generateHookFile } from './hook.js';
export { generateStateFiles } from './state.js';

// Re-export types for external use
export type { GenerationResult, GenerationError, TemplateData } from '../types.js';
export type { DomainModelIR } from '../../interview/types.js';

import type { DomainModelIR } from '../../interview/types.js';
import type { TemplateEngine } from '../engine.js';
import type { GenerationResult, GenerationError } from '../types.js';
import type { EnrichedViewModel } from '../types.js';
import { generateSkillFile } from './skill.js';
import { generateAgentFiles } from './agent.js';
import { generateAgentFilesWithContent } from './agent.js';
import { generateHookFile } from './hook.js';
import { generateStateFiles } from './state.js';
import { generateStateFilesWithContent } from './state.js';
import { join } from 'node:path';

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
export async function generateAll(
  ir: DomainModelIR,
  engine: TemplateEngine,
  outputDir: string
): Promise<GenerationResult> {
  const generated: string[] = [];
  const errors: GenerationError[] = [];

  // Generate skill files
  const skillResult = await generateSkillFile(ir, engine, outputDir);
  generated.push(...skillResult.generated);
  errors.push(...skillResult.errors);

  // Generate agent files
  const agentsResult = await generateAgentFiles(ir, engine, outputDir);
  generated.push(...agentsResult.generated);
  errors.push(...agentsResult.errors);

  // Generate hook file
  const hookResult = await generateHookFile(ir, engine, outputDir);
  generated.push(...hookResult.generated);
  errors.push(...hookResult.errors);

  // Generate state files
  const stateResult = await generateStateFiles(ir, engine, outputDir);
  generated.push(...stateResult.generated);
  errors.push(...stateResult.errors);

  return {
    success: errors.length === 0,
    generated,
    errors,
  };
}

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
export async function generateAllWithOptions(
  ir: DomainModelIR,
  engine: TemplateEngine,
  outputDir: string,
  options?: {
    skillsDir?: string;
    agentsDir?: string;
    hooksDir?: string;
    stateDir?: string;
  }
): Promise<GenerationResult> {
  const generated: string[] = [];
  const errors: GenerationError[] = [];

  const skillsDir = options?.skillsDir ?? outputDir;
  const agentsDir = options?.agentsDir ?? join(outputDir, 'agents');
  const hooksDir = options?.hooksDir ?? outputDir;
  const stateDir = options?.stateDir ?? outputDir;

  // Generate skill files
  const skillResult = await generateSkillFile(ir, engine, skillsDir);
  generated.push(...skillResult.generated);
  errors.push(...skillResult.errors);

  // Generate agent files
  const agentsResult = await generateAgentFiles(ir, engine, agentsDir);
  generated.push(...agentsResult.generated);
  errors.push(...agentsResult.errors);

  // Generate hook file
  const hookResult = await generateHookFile(ir, engine, hooksDir);
  generated.push(...hookResult.generated);
  errors.push(...hookResult.errors);

  // Generate state files
  const stateResult = await generateStateFiles(ir, engine, stateDir);
  generated.push(...stateResult.generated);
  errors.push(...stateResult.errors);

  return {
    success: errors.length === 0,
    generated,
    errors,
  };
}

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
export async function generateAllWithContent(
  ir: DomainModelIR,
  engine: TemplateEngine,
  outputDir: string,
  enrichedViewModel: EnrichedViewModel
): Promise<GenerationResult> {
  const generated: string[] = [];
  const errors: GenerationError[] = [];

  // Generate skill files (doesn't use LLM content)
  const skillResult = await generateSkillFile(ir, engine, outputDir);
  generated.push(...skillResult.generated);
  errors.push(...skillResult.errors);

  // Generate agent files with LLM content
  const agentsDir = join(outputDir, 'agents');
  const agentsResult = await generateAgentFilesWithContent(ir, engine, agentsDir, enrichedViewModel);
  generated.push(...agentsResult.generated);
  errors.push(...agentsResult.errors);

  // Generate hook file (doesn't use LLM content)
  const hookResult = await generateHookFile(ir, engine, outputDir);
  generated.push(...hookResult.generated);
  errors.push(...hookResult.errors);

  // Generate state files with LLM content
  const stateResult = await generateStateFilesWithContent(ir, engine, outputDir, enrichedViewModel);
  generated.push(...stateResult.generated);
  errors.push(...stateResult.errors);

  return {
    success: errors.length === 0,
    generated,
    errors,
  };
}

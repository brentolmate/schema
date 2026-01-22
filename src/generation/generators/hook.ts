/**
 * Hook File Generator
 *
 * Generates hook.json files from DomainModelIR using template rendering.
 * Validates JSON structure after rendering and writes to output directory.
 */

import type { DomainModelIR } from '../../interview/types.js';
import type { TemplateEngine } from '../engine.js';
import type { GenerationResult, GenerationError } from '../types.js';
import { toViewModel } from '../view-model.js';
import { validateHookJson } from '../validators/index.js';
import { writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { existsSync } from 'node:fs';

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
export async function generateHookFile(
  ir: DomainModelIR,
  engine: TemplateEngine,
  outputDir: string
): Promise<GenerationResult> {
  const generated: string[] = [];
  const errors: GenerationError[] = [];

  try {
    // Transform IR to ViewModel
    const viewModel = toViewModel(ir) as unknown as Record<string, unknown>;

    // Render template
    const rendered = await engine.render('hooks/hook.json.eta', viewModel);

    // Validate output
    const validationErrors = validateHookJson(rendered);
    if (validationErrors.length > 0) {
      errors.push({
        file: join(outputDir, 'hook.json'),
        type: 'validation',
        message: `Hook validation failed: ${validationErrors.map((e) => e.message).join(', ')}`,
      });
      return { success: false, generated, errors };
    }

    // Ensure output directory exists
    if (!existsSync(outputDir)) {
      await mkdir(outputDir, { recursive: true });
    }

    // Write to file
    const outputPath = join(outputDir, 'hook.json');
    await writeFile(outputPath, rendered, 'utf-8');
    generated.push(outputPath);

    return { success: true, generated, errors };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    errors.push({
      file: join(outputDir, 'hook.json'),
      type: 'render',
      message: `Failed to generate hook.json: ${errorMessage}`,
    });
    return { success: false, generated, errors };
  }
}

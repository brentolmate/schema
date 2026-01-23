/**
 * State File Generator
 *
 * Generates project state documentation files from DomainModelIR.
 * Renders multiple templates (PROJECT.md, STATE.md, ROADMAP.md, REQUIREMENTS.md, CONTEXT.md).
 * Validates basic YAML structure for each file.
 */
import { toViewModel } from '../view-model.js';
import { parseYamlFrontmatter } from '../validators/skill.js';
import { writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { existsSync } from 'node:fs';
/**
 * State file template mappings
 * Maps template paths to output filenames
 */
const STATE_TEMPLATES = [
    { template: 'state/project.md.eta', output: 'PROJECT.md', validate: true },
    { template: 'state/state.md.eta', output: 'STATE.md', validate: true },
    { template: 'state/roadmap.md.eta', output: 'ROADMAP.md', validate: true },
    { template: 'state/requirements.md.eta', output: 'REQUIREMENTS.md', validate: true },
    { template: 'state/context.md.eta', output: 'CONTEXT.md', validate: true },
];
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
export async function generateStateFiles(ir, engine, outputDir) {
    const generated = [];
    const errors = [];
    try {
        // Transform IR to ViewModel
        const viewModel = toViewModel(ir);
        // Ensure output directory exists
        if (!existsSync(outputDir)) {
            await mkdir(outputDir, { recursive: true });
        }
        // Generate each state file
        for (const { template, output, validate } of STATE_TEMPLATES) {
            try {
                // Render template
                const rendered = await engine.render(template, viewModel);
                // Basic YAML validation if enabled (just check parseable)
                if (validate) {
                    try {
                        parseYamlFrontmatter(rendered);
                    }
                    catch (yamlError) {
                        errors.push({
                            file: join(outputDir, output),
                            type: 'validation',
                            message: `YAML parsing failed for ${output}: ${yamlError instanceof Error ? yamlError.message : 'Unknown error'}`,
                        });
                        continue; // Skip writing this file but continue with others
                    }
                }
                // Write to file
                const outputPath = join(outputDir, output);
                await writeFile(outputPath, rendered, 'utf-8');
                generated.push(outputPath);
            }
            catch (error) {
                const errorMessage = error instanceof Error ? error.message : 'Unknown error';
                errors.push({
                    file: join(outputDir, output),
                    type: 'render',
                    message: `Failed to generate ${output}: ${errorMessage}`,
                });
            }
        }
        return {
            success: errors.length === 0,
            generated,
            errors,
        };
    }
    catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        errors.push({
            file: outputDir,
            type: 'render',
            message: `Failed to generate state files: ${errorMessage}`,
        });
        return { success: false, generated, errors };
    }
}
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
export async function generateStateFilesWithContent(_ir, engine, outputDir, enrichedViewModel) {
    const generated = [];
    const errors = [];
    try {
        // Prepare enriched view model for template use
        const viewModel = enrichedViewModel;
        // Ensure output directory exists
        if (!existsSync(outputDir)) {
            await mkdir(outputDir, { recursive: true });
        }
        // Generate each state file
        for (const { template, output, validate } of STATE_TEMPLATES) {
            try {
                // Render template
                const rendered = await engine.render(template, viewModel);
                // Basic YAML validation if enabled (just check parseable)
                if (validate) {
                    try {
                        parseYamlFrontmatter(rendered);
                    }
                    catch (yamlError) {
                        errors.push({
                            file: join(outputDir, output),
                            type: 'validation',
                            message: `YAML parsing failed for ${output}: ${yamlError instanceof Error ? yamlError.message : 'Unknown error'}`,
                        });
                        continue; // Skip writing this file but continue with others
                    }
                }
                // Write to file
                const outputPath = join(outputDir, output);
                await writeFile(outputPath, rendered, 'utf-8');
                generated.push(outputPath);
            }
            catch (error) {
                const errorMessage = error instanceof Error ? error.message : 'Unknown error';
                errors.push({
                    file: join(outputDir, output),
                    type: 'render',
                    message: `Failed to generate ${output}: ${errorMessage}`,
                });
            }
        }
        return {
            success: errors.length === 0,
            generated,
            errors,
        };
    }
    catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        errors.push({
            file: outputDir,
            type: 'render',
            message: `Failed to generate state files: ${errorMessage}`,
        });
        return { success: false, generated, errors };
    }
}
//# sourceMappingURL=state.js.map
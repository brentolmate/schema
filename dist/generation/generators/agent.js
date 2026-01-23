/**
 * Agent File Generator
 *
 * Generates SUBAGENT.md files from DomainModelIR using template rendering.
 * Creates one file per agent definition based on phase ordering.
 */
import { toViewModel } from '../view-model.js';
import { validateAgentFrontmatter } from '../validators/index.js';
import { writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { existsSync } from 'node:fs';
import { slugify } from '../helpers.js';
/**
 * Default agent definitions when phase ordering is not available
 */
const DEFAULT_AGENTS = [
    { name: 'planner', description: 'Plans and coordinates work' },
    { name: 'executor', description: 'Executes planned tasks' },
    { name: 'reviewer', description: 'Reviews and validates outputs' },
];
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
export async function generateAgentFiles(ir, engine, outputDir) {
    const generated = [];
    const errors = [];
    try {
        // Transform IR to ViewModel
        const viewModel = toViewModel(ir);
        // Determine agent definitions from phase ordering
        const phaseOrdering = ir.concepts.phase.ordering;
        const agents = phaseOrdering && phaseOrdering.length > 0
            ? phaseOrdering.map((phase) => ({
                name: slugify(phase),
                description: `Agent for ${phase} phase`,
            }))
            : [...DEFAULT_AGENTS];
        // Create agents output directory
        const agentsDir = join(outputDir, 'agents');
        if (!existsSync(agentsDir)) {
            await mkdir(agentsDir, { recursive: true });
        }
        // Generate each agent file
        for (const agent of agents) {
            try {
                // Prepare agent-specific view model
                const agentViewModel = {
                    ...viewModel,
                    agent: {
                        name: agent.name,
                        description: agent.description,
                    },
                };
                // Render template
                const rendered = await engine.render('agents/agent.md.eta', agentViewModel);
                // Validate output
                const validationErrors = validateAgentFrontmatter(rendered);
                if (validationErrors.length > 0) {
                    errors.push({
                        file: join(agentsDir, `${agent.name}.md`),
                        type: 'validation',
                        message: `Agent validation failed for ${agent.name}: ${validationErrors.map((e) => e.message).join(', ')}`,
                    });
                    continue; // Skip writing this file but continue with others
                }
                // Write to file
                const outputPath = join(agentsDir, `${agent.name}.md`);
                await writeFile(outputPath, rendered, 'utf-8');
                generated.push(outputPath);
            }
            catch (error) {
                const errorMessage = error instanceof Error ? error.message : 'Unknown error';
                errors.push({
                    file: join(agentsDir, `${agent.name}.md`),
                    type: 'render',
                    message: `Failed to generate ${agent.name}.md: ${errorMessage}`,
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
            message: `Failed to generate agent files: ${errorMessage}`,
        });
        return { success: false, generated, errors };
    }
}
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
export async function generateAgentFilesWithContent(ir, engine, outputDir, enrichedViewModel) {
    const generated = [];
    const errors = [];
    try {
        // Determine agent definitions from phase ordering
        const phaseOrdering = ir.concepts.phase.ordering;
        const agents = phaseOrdering && phaseOrdering.length > 0
            ? phaseOrdering.map((phase) => ({
                name: slugify(phase),
                description: `Agent for ${phase} phase`,
                displayName: phase,
            }))
            : [...DEFAULT_AGENTS].map((a) => ({ ...a, displayName: a.name }));
        // Create agents output directory
        const agentsDir = join(outputDir, 'agents');
        if (!existsSync(agentsDir)) {
            await mkdir(agentsDir, { recursive: true });
        }
        // Prepare enriched view model for template use
        const viewModel = enrichedViewModel;
        // Generate each agent file
        for (const agent of agents) {
            try {
                // Prepare agent-specific view model
                const agentViewModel = {
                    ...viewModel,
                    agent: {
                        name: agent.name,
                        displayName: agent.displayName,
                        description: agent.description,
                    },
                };
                // Render template
                const rendered = await engine.render('agents/agent.md.eta', agentViewModel);
                // Validate output
                const validationErrors = validateAgentFrontmatter(rendered);
                if (validationErrors.length > 0) {
                    errors.push({
                        file: join(agentsDir, `${agent.name}.md`),
                        type: 'validation',
                        message: `Agent validation failed for ${agent.name}: ${validationErrors.map((e) => e.message).join(', ')}`,
                    });
                    continue; // Skip writing this file but continue with others
                }
                // Write to file
                const outputPath = join(agentsDir, `${agent.name}.md`);
                await writeFile(outputPath, rendered, 'utf-8');
                generated.push(outputPath);
            }
            catch (error) {
                const errorMessage = error instanceof Error ? error.message : 'Unknown error';
                errors.push({
                    file: join(agentsDir, `${agent.name}.md`),
                    type: 'render',
                    message: `Failed to generate ${agent.name}.md: ${errorMessage}`,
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
            message: `Failed to generate agent files: ${errorMessage}`,
        });
        return { success: false, generated, errors };
    }
}
//# sourceMappingURL=agent.js.map
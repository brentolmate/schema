/**
 * Generation Orchestrator
 *
 * Coordinates the end-to-end generation workflow:
 * 1. Loads Domain Model IR from .planning/domains/{domain}/model.md
 * 2. Transforms IR to ViewModel for template consumption
 * 3. Orchestrates batch generation via generators
 * 4. Writes generated files to .planning/generated/{domain}/
 * 5. Formats and returns results with error collection
 */
import type { GenerationResult, GenerationError } from './types.js';
/**
 * Generation orchestrator options
 */
export interface OrchestratorOptions {
    templateDir?: string;
    outputBaseDir?: string;
}
/**
 * Generation Orchestrator class
 *
 * Manages the complete generation workflow from IR loading to file output.
 * Provides error collection and formatted result reporting.
 */
export declare class GenerationOrchestrator {
    private projectDir;
    private outputBaseDir;
    private engine;
    /**
     * Creates a new GenerationOrchestrator
     *
     * @param projectDir - Root project directory path
     * @param options - Optional configuration for template/output directories
     */
    constructor(projectDir: string, options?: OrchestratorOptions);
    /**
     * Generates methodology files for a domain
     *
     * @param domain - Domain name (will be sanitized for filesystem)
     * @param dryRun - If true, validates without writing files
     * @returns GenerationResult with generated files and any errors
     */
    generate(domain: string, dryRun?: boolean): Promise<GenerationResult>;
    /**
     * Loads Domain Model IR from disk
     *
     * @param domain - Domain name to load
     * @returns Domain Model IR
     * @throws Error if model not found or cannot be parsed
     */
    private loadIR;
    /**
     * Ensures the output directory exists for a domain
     *
     * @param domain - Domain name
     * @returns Absolute path to output directory
     */
    private ensureOutputDirectory;
    /**
     * Formats generation errors for CLI display
     *
     * Groups errors by file and formats with clear indicators.
     *
     * @param errors - Array of generation errors
     * @returns Formatted error string for display
     */
    formatErrors(errors: GenerationError[]): string;
    /**
     * Formats error type as a readable label
     *
     * @param type - Error type
     * @returns Human-readable label
     */
    private formatErrorType;
    /**
     * Formats generation result summary for CLI display
     *
     * Shows file count, file tree, and any errors with clear formatting.
     *
     * @param result - Generation result
     * @param domain - Domain name for display
     * @returns Formatted summary string
     */
    formatSummary(result: GenerationResult, domain: string): string;
    /**
     * Formats file list as a tree structure
     *
     * @param files - Array of file paths
     * @returns Formatted tree lines
     */
    private formatFileTree;
    /**
     * Formats dry-run preview
     *
     * Shows what would be generated without writing files.
     *
     * @param result - Generation result from dry run
     * @param domain - Domain name for display
     * @returns Formatted preview string
     */
    formatDryRunPreview(result: GenerationResult, domain: string): string;
}
/**
 * Convenience function to generate methodology files
 *
 * Creates an orchestrator instance and executes generation.
 *
 * @param domain - Domain name to generate
 * @param projectDir - Root project directory
 * @param dryRun - If true, validate without writing files
 * @returns GenerationResult with generated files and any errors
 */
export declare function generateMethodology(domain: string, projectDir: string, dryRun?: boolean): Promise<GenerationResult>;
//# sourceMappingURL=orchestrator.d.ts.map
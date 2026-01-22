/**
 * Generation Orchestrator
 *
 * Coordinates the end-to-end generation workflow:
 * 1. Loads Domain Model IR from .planning/domains/{domain}/model.md
 * 2. Transforms IR to ViewModel for template consumption
 * 3. Optionally generates LLM content for hybrid output
 * 4. Orchestrates batch generation via generators
 * 5. Writes generated files to .planning/generated/{domain}/
 * 6. Formats and returns results with error collection
 */

import * as fs from 'node:fs/promises';
import * as path from 'node:path';
import type { DomainModelIR } from '../interview/types.js';
import type { TemplateEngine } from './engine.js';
import type { GenerationResult, GenerationError, ExtendedOrchestratorOptions, EnrichedViewModel } from './types.js';
import { loadDomainModel } from '../utils/fs.js';
import { TemplateEngine as DefaultTemplateEngine } from './engine.js';
import { generateAll, generateAllWithContent } from './generators/index.js';
import { generateDomainContent } from './content/index.js';
import { toEnrichedViewModel } from './view-model.js';

/**
 * Generation orchestrator options
 *
 * Extended to support hybrid template + LLM content generation.
 * Maintains backward compatibility with existing code.
 */
export interface OrchestratorOptions extends ExtendedOrchestratorOptions {}

/**
 * Generation Orchestrator class
 *
 * Manages the complete generation workflow from IR loading to file output.
 * Provides error collection and formatted result reporting.
 */
export class GenerationOrchestrator {
  private projectDir: string;
  private outputBaseDir: string;
  private engine: TemplateEngine;
  private options: OrchestratorOptions;

  /**
   * Creates a new GenerationOrchestrator
   *
   * @param projectDir - Root project directory path
   * @param options - Optional configuration for template/output directories and content generation
   */
  constructor(projectDir: string, options?: OrchestratorOptions) {
    this.projectDir = projectDir;
    this.outputBaseDir = options?.outputBaseDir ?? path.join(projectDir, '.planning', 'generated');
    this.engine = new DefaultTemplateEngine(options?.templateDir);
    this.options = options ?? {};
  }

  /**
   * Generates methodology files for a domain
   *
   * @param domain - Domain name (will be sanitized for filesystem)
   * @param dryRun - If true, validates without writing files
   * @returns GenerationResult with generated files and any errors
   */
  async generate(domain: string, dryRun: boolean = false): Promise<GenerationResult> {
    // Load Domain Model IR
    const ir = await this.loadIR(domain);

    // Prepare output directory
    // For dry-run, use a temp directory to avoid file system errors
    const outputDir = dryRun
      ? path.join(this.projectDir, '.planning', 'generated', '__dry-run__')
      : await this.ensureOutputDirectory(domain);

    // Generate LLM content if useContent is enabled
    let enrichedViewModel: EnrichedViewModel | undefined;
    if (this.options.useContent) {
      try {
        this.options.onContentProgress?.('Generating domain-specific content...');
        const llmContent = await generateDomainContent(ir);
        this.options.onContentProgress?.('Enriching templates with LLM content...');
        enrichedViewModel = toEnrichedViewModel(ir, llmContent);
      } catch (error) {
        console.warn('LLM content generation failed, falling back to template-only mode:', error);
        // Continue with template-only generation
      }
    }

    // Generate files using enriched view model if content was generated, otherwise use standard generation
    const result = enrichedViewModel
      ? await generateAllWithContent(ir, this.engine, outputDir, enrichedViewModel)
      : await generateAll(ir, this.engine, outputDir);

    // For dry-run, transform the generated file paths to show relative names
    // instead of the temp directory paths
    if (dryRun) {
      // Strip the temp directory prefix to get relative paths
      const tempPrefix = path.join(this.projectDir, '.planning', 'generated', '__dry-run__') + path.sep;
      result.generated = result.generated.map(f => f.replace(tempPrefix, ''));
    }

    return result;
  }

  /**
   * Loads Domain Model IR from disk
   *
   * @param domain - Domain name to load
   * @returns Domain Model IR
   * @throws Error if model not found or cannot be parsed
   */
  private async loadIR(domain: string): Promise<DomainModelIR> {
    return loadDomainModel(domain, this.projectDir);
  }

  /**
   * Ensures the output directory exists for a domain
   *
   * @param domain - Domain name
   * @returns Absolute path to output directory
   */
  private async ensureOutputDirectory(domain: string): Promise<string> {
    // Sanitize domain name for filesystem
    const sanitizedDomain = domain
      .toLowerCase()
      .trim()
      .replace(/\s+/g, '-')
      .replace(/[^a-z0-9-]/g, '');

    const outputDir = path.join(this.outputBaseDir, sanitizedDomain);

    await fs.mkdir(outputDir, { recursive: true });
    await fs.mkdir(path.join(outputDir, 'agents'), { recursive: true });
    await fs.mkdir(path.join(outputDir, 'hooks'), { recursive: true });

    return outputDir;
  }


  /**
   * Formats generation errors for CLI display
   *
   * Groups errors by file and formats with clear indicators.
   *
   * @param errors - Array of generation errors
   * @returns Formatted error string for display
   */
  formatErrors(errors: GenerationError[]): string {
    if (errors.length === 0) {
      return '';
    }

    const lines: string[] = [];

    // Group errors by file
    const errorsByFile = new Map<string, GenerationError[]>();
    for (const error of errors) {
      const existing = errorsByFile.get(error.file) ?? [];
      existing.push(error);
      errorsByFile.set(error.file, existing);
    }

    // Format each file's errors
    for (const [file, fileErrors] of errorsByFile) {
      lines.push(`\n  ${file}:`);

      for (const error of fileErrors) {
        const location = error.line ? `:${error.line}` : '';
        const typeLabel = this.formatErrorType(error.type);
        lines.push(`    ${typeLabel} ${location}: ${error.message}`);
      }
    }

    return lines.join('\n');
  }

  /**
   * Formats error type as a readable label
   *
   * @param type - Error type
   * @returns Human-readable label
   */
  private formatErrorType(type: GenerationError['type']): string {
    switch (type) {
      case 'validation':
        return '[validation]';
      case 'render':
        return '[render]';
      case 'write':
        return '[write]';
      default:
        return '[error]';
    }
  }

  /**
   * Formats generation result summary for CLI display
   *
   * Shows file count, file tree, and any errors with clear formatting.
   *
   * @param result - Generation result
   * @param domain - Domain name for display
   * @returns Formatted summary string
   */
  formatSummary(result: GenerationResult, domain: string): string {
    const lines: string[] = [];

    if (result.success && result.generated.length > 0) {
      // Success header
      lines.push(`\n✓ Generated ${result.generated.length} file${result.generated.length === 1 ? '' : 's'} for ${domain} domain\n`);

      // Output directory
      const sanitizedDomain = domain
        .toLowerCase()
        .trim()
        .replace(/\s+/g, '-')
        .replace(/[^a-z0-9-]/g, '');
      lines.push(`  Output: .planning/generated/${sanitizedDomain}/\n`);

      // File tree
      lines.push('  Files:');
      lines.push(...this.formatFileTree(result.generated));
    } else if (result.generated.length > 0) {
      // Partial success
      lines.push(`\n⚠️  Generated ${result.generated.length} file${result.generated.length === 1 ? '' : 's'} with ${result.errors.length} error${result.errors.length === 1 ? '' : 's'}\n`);
    } else {
      // Failure
      lines.push(`\n❌ Generation failed with ${result.errors.length} error${result.errors.length === 1 ? '' : 's'}\n`);
    }

    // Errors if any
    if (result.errors.length > 0) {
      lines.push('  Errors:');
      lines.push(this.formatErrors(result.errors));
    }

    return lines.join('\n');
  }

  /**
   * Formats file list as a tree structure
   *
   * @param files - Array of file paths
   * @returns Formatted tree lines
   */
  private formatFileTree(files: string[]): string[] {
    if (files.length === 0) {
      return ['    (none)'];
    }

    // Extract just the filenames for cleaner display
    const sortedFiles = [...files].sort();

    return sortedFiles.map((file, index) => {
      const isLast = index === sortedFiles.length - 1;
      const prefix = isLast ? '└── ' : '├── ';
      const filename = path.basename(file);

      // Add indentation for subdirectories
      const depth = file.split(path.sep).length - 1;
      const indent = '    '.repeat(depth);

      return `${indent}${prefix}${filename}`;
    });
  }

  /**
   * Formats dry-run preview
   *
   * Shows what would be generated without writing files.
   *
   * @param result - Generation result from dry run
   * @param domain - Domain name for display
   * @returns Formatted preview string
   */
  formatDryRunPreview(result: GenerationResult, domain: string): string {
    const lines: string[] = [];

    lines.push(`\n✓ Dry-run complete. No files written.\n`);
    lines.push(`  Would generate ${result.generated.length} file${result.generated.length === 1 ? '' : 's'} for ${domain} domain\n`);
    lines.push('  Preview:');
    lines.push(...this.formatFileTree(result.generated));

    if (result.errors.length > 0) {
      lines.push('\n  Validation errors found:');
      lines.push(this.formatErrors(result.errors));
    }

    return lines.join('\n');
  }
}

/**
 * Convenience function to generate methodology files
 *
 * Creates an orchestrator instance and executes generation.
 *
 * @param domain - Domain name to generate
 * @param projectDir - Root project directory
 * @param dryRunOrOptions - If true, validate without writing files. Or provide options object.
 * @returns GenerationResult with generated files and any errors
 *
 * @example
 * ```ts
 * // Simple dry run
 * await generateMethodology('my-domain', process.cwd(), true);
 *
 * // With LLM content generation
 * await generateMethodology('my-domain', process.cwd(), {
 *   dryRun: false,
 *   useContent: true,
 *   onContentProgress: (msg) => console.log(msg)
 * });
 * ```
 */
export async function generateMethodology(
  domain: string,
  projectDir: string,
  dryRunOrOptions: boolean | { dryRun?: boolean; useContent?: boolean; onContentProgress?: (message: string) => void } = false
): Promise<GenerationResult> {
  // Support both boolean dryRun and options object
  const options = typeof dryRunOrOptions === 'boolean'
    ? { useContent: false }
    : { useContent: false, ...dryRunOrOptions };

  const dryRun = typeof dryRunOrOptions === 'boolean' ? dryRunOrOptions : dryRunOrOptions.dryRun ?? false;

  const orchestrator = new GenerationOrchestrator(projectDir, options);
  return orchestrator.generate(domain, dryRun);
}

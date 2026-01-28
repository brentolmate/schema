/**
 * Install Command Module
 *
 * CLI command for installing generated methodology files to Claude Code skills directory.
 * Supports dry-run mode for previewing changes before writing.
 *
 * Refactored for namespace structure with workflow-based command grouping.
 */
import { Command } from 'commander';
import type { GeneratedFile, AntiPatternWarning, CollisionGroups } from '../installation/types.js';
/**
 * Options for the install command
 */
export interface InstallCommandOptions {
    /** Preview changes without writing files */
    dryRun: boolean;
    /** Overwrite existing files without prompting */
    force: boolean;
    /** Custom target directory for installation */
    target?: string;
    /** Enable LLM-generated domain-specific content */
    useContent: boolean;
}
/**
 * Result of the install command
 */
export interface InstallResult {
    /** Whether installation succeeded */
    success: boolean;
    /** Files that were installed */
    installed: string[];
    /** Files that were skipped */
    skipped: string[];
    /** Files that would be created (dry run) */
    wouldCreate: string[];
    /** Files that would be overwritten (dry run) */
    wouldOverwrite: string[];
    /** Error message if failed */
    error?: string;
    /** Validation warnings */
    warnings: string[];
    /** Critical anti-patterns detected */
    criticalPatterns: AntiPatternWarning[];
    /** Advisory anti-patterns detected */
    advisoryPatterns: AntiPatternWarning[];
    /** Collision information */
    collisions?: CollisionGroups;
    /** Target installation path */
    targetPath?: string;
}
/**
 * Validate that a domain model exists
 *
 * @param domain - Domain name to check
 * @param projectDir - Project directory
 * @returns Error message if invalid, null if valid
 */
export declare function validateDomainExists(domain: string, projectDir: string): Promise<string | null>;
/**
 * Load and validate the domain model
 *
 * @param domain - Domain name
 * @param projectDir - Project directory
 * @returns Domain model IR or throws error
 */
export declare function loadAndValidateModel(domain: string, projectDir: string): Promise<import("../interview/types.js").DomainModelIR>;
/**
 * Install methodology files for a domain
 *
 * @param domain - Domain name to install
 * @param options - Install command options
 * @param projectDir - Project directory
 * @returns Install result
 */
export declare function installDomain(domain: string, options: InstallCommandOptions, projectDir: string): Promise<InstallResult>;
/**
 * Preview installation changes without writing files
 *
 * @param domain - Domain name to preview
 * @param options - Install command options (dryRun will be set to true, force ignored)
 * @param projectDir - Project directory
 * @returns Install result with preview information
 */
export declare function previewInstall(domain: string, options: Omit<InstallCommandOptions, 'dryRun' | 'force'> & {
    force?: boolean;
}, projectDir: string): Promise<InstallResult>;
/**
 * Backward compatibility alias for installDomain
 */
export { installDomain as install };
/**
 * Format install result for CLI display
 *
 * @param result - Install result
 * @param domain - Domain name
 * @returns Formatted output string
 */
export declare function formatInstallResult(result: InstallResult, domain: string): string;
/**
 * Generate preview with diffs for files that would be changed
 *
 * @param result - Install result with collisions
 * @param generatedFiles - Generated file contents
 * @returns Formatted preview with diffs
 */
export declare function formatPreviewWithDiffs(result: InstallResult, generatedFiles: GeneratedFile[]): Promise<string>;
/**
 * Get helpful error message for common installation errors
 *
 * @param errorCode - Error type identifier
 * @param context - Additional context (e.g., domain name)
 * @returns Helpful error message with suggestions
 */
export declare function getHelpfulErrorMessage(errorCode: string, context?: string): string;
/**
 * Install command group for Commander.js
 */
export declare const installCmd: Command;
export default installCmd;
//# sourceMappingURL=install.d.ts.map
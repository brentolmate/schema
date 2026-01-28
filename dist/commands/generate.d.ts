/**
 * Generate Command Module
 *
 * Provides generation-related commands for the CLI.
 * - default: Generate methodology files from domain model
 * - validate: Validate domain model without writing files
 */
import { Command } from 'commander';
/**
 * Generate methodology files for a domain
 *
 * @param domain - Domain name
 * @param projectDir - Project directory
 * @param options - Generation options
 */
export declare function generateDomain(domain: string, projectDir: string, options: {
    dryRun: boolean;
    useContent: boolean;
}): Promise<void>;
/**
 * Validate domain model without writing files
 *
 * @param domain - Domain name
 * @param projectDir - Project directory
 * @param options - Validation options
 */
export declare function validateDomain(domain: string, projectDir: string, options: {
    useContent: boolean;
}): Promise<void>;
/**
 * Generate command group for Commander.js
 */
export declare const generateCmd: Command;
export default generateCmd;
//# sourceMappingURL=generate.d.ts.map
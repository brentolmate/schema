/**
 * Generate Command Module
 *
 * Provides generation-related commands for the CLI.
 * - default: Generate methodology files from domain model
 * - validate: Validate domain model without writing files
 */

import { Command } from 'commander';
import { GenerationOrchestrator } from '../generation/orchestrator.js';
import { CliError, formatCliError, ErrorCategory, domainNotFound } from '../cli/errors.js';
import { showHint, createHintContext } from '../cli/hints.js';
import chalk from 'chalk';

/**
 * Generate methodology files for a domain
 *
 * @param domain - Domain name
 * @param projectDir - Project directory
 * @param options - Generation options
 */
export async function generateDomain(
  domain: string,
  projectDir: string,
  options: { dryRun: boolean; useContent: boolean }
): Promise<void> {
  try {
    const orchestrator = new GenerationOrchestrator(projectDir, {
      useContent: options.useContent,
      onContentProgress: (msg) => console.log(`  ${msg}`),
    });
    const result = await orchestrator.generate(domain, options.dryRun);

    // Handle validation errors
    if (result.errors.length > 0) {
      console.error(chalk.bold('\n' + '='.repeat(60)));
      console.error(chalk.red('Generation completed with errors'));
      console.error(chalk.bold('='.repeat(60)));
      console.error(orchestrator.formatErrors(result.errors));
      throw new CliError(
        `Generation failed with ${result.errors.length} error(s)`,
        ErrorCategory.VALIDATION,
        false,
        'Review the errors above and fix the domain model'
      );
    }

    // Handle success
    if (options.dryRun) {
      console.log(orchestrator.formatDryRunPreview(result, domain));
    } else {
      console.log(orchestrator.formatSummary(result, domain));
      // Show contextual hint after successful generation
      showHint(createHintContext('generate', 'success', domain));
    }

  } catch (error) {
    if (error instanceof CliError) {
      console.error('\n' + formatCliError(error));
    } else if (error instanceof Error) {
      const cliError = error.message.includes('Domain model not found')
        ? domainNotFound(domain)
        : new CliError(
            error.message,
            ErrorCategory.SYSTEM,
            false,
            undefined,
            'During generation'
          );
      console.error('\n' + formatCliError(cliError));

      // Provide helpful suggestions for common errors
      if (error.message.includes('Domain model not found')) {
        showHint(createHintContext('generate', 'missing-model', domain));
      } else if (error.message.includes('ANTHROPIC_API_KEY')) {
        console.error(chalk.dim('\nSuggestion: Set the ANTHROPIC_API_KEY environment variable:'));
        console.error(chalk.dim('   export ANTHROPIC_API_KEY=your_key_here'));
      } else if (error.message.includes('EACCES') || error.message.includes('permission')) {
        console.error(chalk.dim('\nSuggestion: Check file permissions for the .planning directory.'));
      } else if (error.message.includes('Failed to parse')) {
        console.error(chalk.dim('\nSuggestion: The domain model file may be corrupted. Try re-running the interview.'));
      }
    } else {
      console.error(chalk.red('\nAn unknown error occurred during generation.'));
    }
    throw error;
  }
}

/**
 * Validate domain model without writing files
 *
 * @param domain - Domain name
 * @param projectDir - Project directory
 * @param options - Validation options
 */
export async function validateDomain(
  domain: string,
  projectDir: string,
  options: { useContent: boolean }
): Promise<void> {
  try {
    console.log(chalk.bold('\n' + '='.repeat(60)));
    console.log(chalk.cyan(`Validating domain model: ${domain}`));
    console.log(chalk.bold('='.repeat(60) + '\n'));

    await generateDomain(domain, projectDir, { dryRun: true, useContent: options.useContent });

    console.log(chalk.green('\nValidation complete.\n'));
    showHint(createHintContext('generate/validate', 'success', domain));

  } catch (error) {
    if (error instanceof CliError) {
      console.error('\n' + formatCliError(error));
    } else if (error instanceof Error) {
      const cliError = error.message.includes('Domain model not found')
        ? domainNotFound(domain)
        : new CliError(
            error.message,
            ErrorCategory.VALIDATION,
            false,
            undefined,
            'During validation'
          );
      console.error('\n' + formatCliError(cliError));
    } else {
      console.error(chalk.red('\nAn unknown error occurred during validation.'));
    }
    throw error;
  }
}

/**
 * Generate command group for Commander.js
 */
export const generateCmd = new Command('generate')
  .description('Generation commands for methodology files');

// Default generate command (generates methodology files)
generateCmd
  .argument('<domain>', 'Domain name to generate')
  .option('-d, --dry-run', 'Validate without writing files', false)
  .option('--use-content', 'Enable LLM-generated domain-specific content', false)
  .description('Generate methodology files from domain model')
  .action(async (domain: string, options: { dryRun: boolean; useContent: boolean }) => {
    try {
      await generateDomain(domain, process.cwd(), options);
    } catch (error) {
      // Error already handled and logged in generateDomain
      process.exit(1);
    }
  });

// Validate subcommand
generateCmd
  .command('validate <domain>')
  .option('--use-content', 'Enable LLM-generated domain-specific content', false)
  .description('Validate domain model without writing files')
  .action(async (domain: string, options: { useContent: boolean }) => {
    try {
      await validateDomain(domain, process.cwd(), options);
    } catch (error) {
      // Error already handled and logged in validateDomain
      process.exit(1);
    }
  });

// Make generateCmd the default export
export default generateCmd;

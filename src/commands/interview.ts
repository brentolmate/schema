/**
 * Interview Command Module
 *
 * Provides interview-related commands for the CLI.
 * - start: Start a domain interview to extract domain understanding
 * - list: List all interviewed domains
 */

import { Command } from 'commander';
import { runInterview } from '../interview/index.js';
import { saveDomainModel, domainModelExists, listDomainModels } from '../utils/fs.js';
import { CliError, formatCliError, ErrorCategory } from '../cli/errors.js';
import { showHint, createHintContext } from '../cli/hints.js';
import chalk from 'chalk';
import * as fs from 'node:fs/promises';
import * as path from 'node:path';

/**
 * Start a domain interview
 *
 * @param domain - Optional domain name
 * @param projectDir - Project directory
 * @param options - Command options
 */
export async function startInterview(
  domain: string | undefined,
  projectDir: string,
  options: { resume: boolean }
): Promise<void> {
  // Check for resume flag
  if (options.resume) {
    console.log(chalk.yellow('Resume functionality is coming soon in a future update.'));
    console.log('For now, a new interview will be started.\n');
  }

  try {
    // Run the interview
    const domainModel = await runInterview(projectDir, domain);

    // Check if model already exists
    const existingModel = await domainModelExists(domainModel.meta.domainName, projectDir);

    if (existingModel) {
      console.log(chalk.yellow(`\nDomain model for "${domainModel.meta.domainName}" already exists.`));
      console.log(chalk.dim('   Run with --overwrite flag to replace it, or delete the existing model first.'));
      console.log(chalk.dim(`   Existing model: .planning/domains/${domainModel.meta.domainName}/model.md`));
      throw new CliError(
        'Domain model already exists',
        ErrorCategory.USER,
        false,
        undefined,
        `Use --overwrite to replace the existing model`
      );
    }

    // Save the domain model
    const savedPath = await saveDomainModel(domainModel, projectDir);

    console.log(chalk.bold('\n' + '='.repeat(60)));
    console.log(chalk.green('Domain model saved successfully!'));
    console.log(chalk.bold('='.repeat(60)));
    console.log(`\n  ${chalk.bold('Domain:')} ${domainModel.meta.domainName}`);
    console.log(`  ${chalk.bold('File:')}   ${savedPath}\n`);

    // Show contextual hint
    showHint(createHintContext('interview/start', 'success', domainModel.meta.domainName));

  } catch (error) {
    if (error instanceof CliError) {
      console.error('\n' + formatCliError(error));
      showHint(createHintContext('interview/start', 'error'));
    } else if (error instanceof Error) {
      const cliError = new CliError(
        error.message,
        ErrorCategory.SYSTEM,
        false,
        undefined,
        'During interview execution'
      );
      console.error('\n' + formatCliError(cliError));
      showHint(createHintContext('interview/start', 'error'));

      // Provide helpful suggestions for common errors
      if (error.message.includes('ANTHROPIC_API_KEY')) {
        console.error(chalk.dim('\nSuggestion: Set the ANTHROPIC_API_KEY environment variable:'));
        console.error(chalk.dim('   export ANTHROPIC_API_KEY=your_key_here'));
        console.error(chalk.dim('\n   Or create a .env file with your API key.'));
      } else if (error.message.includes('EACCES') || error.message.includes('permission')) {
        console.error(chalk.dim('\nSuggestion: Check file permissions for the .planning directory.'));
      } else if (error.message.includes('ENOENT')) {
        console.error(chalk.dim('\nSuggestion: Make sure you\'re in a valid project directory.'));
      }
    } else {
      console.error(chalk.red('\nAn unknown error occurred during the interview.'));
    }
    throw error;
  }
}

/**
 * List all interviewed domains
 *
 * @param projectDir - Project directory
 */
export async function listInterviews(projectDir: string): Promise<void> {
  try {
    const domains = await listDomainModels(projectDir);

    if (domains.length === 0) {
      console.log(chalk.dim('\nNo domain models found.\n'));
      showHint(createHintContext('interview/list', 'empty'));
      return;
    }

    console.log(chalk.bold('\n' + '='.repeat(60)));
    console.log(chalk.bold(`Interviewed Domains (${domains.length})`));
    console.log(chalk.bold('='.repeat(60) + '\n'));

    const domainsDir = path.join(projectDir, '.planning', 'domains');

    // Sort domains by modified time (newest first)
    const domainsWithStats = await Promise.all(
      domains.map(async (domain) => {
        const modelPath = path.join(domainsDir, domain, 'model.md');
        try {
          const stats = await fs.stat(modelPath);
          return { domain, mtime: stats.mtime };
        } catch {
          return { domain, mtime: new Date(0) };
        }
      })
    );

    domainsWithStats.sort((a, b) => b.mtime.getTime() - a.mtime.getTime());

    // Display in table format
    for (const { domain, mtime } of domainsWithStats) {
      const dateStr = mtime.toISOString().split('T')[0];
      console.log(`  ${chalk.cyan(domain.padEnd(25))} ${chalk.dim(dateStr)}`);
    }

    console.log('');
    console.log(chalk.dim(`  Run "schema generate <domain>" to generate methodology files.`));
    console.log('');

  } catch (error) {
    if (error instanceof CliError) {
      console.error('\n' + formatCliError(error));
    } else if (error instanceof Error) {
      const cliError = new CliError(
        error.message,
        ErrorCategory.SYSTEM,
        false,
        undefined,
        'While listing domains'
      );
      console.error('\n' + formatCliError(cliError));
    } else {
      console.error(chalk.red('\nAn unknown error occurred while listing domains.'));
    }
    throw error;
  }
}

/**
 * Interview command group for Commander.js
 */
export const interviewCmd = new Command('interview')
  .description('Interview commands for domain understanding extraction');

// Start interview subcommand
interviewCmd
  .command('start [domain]')
  .description('Start conversational interview to extract domain understanding')
  .option('-r, --resume', 'Resume an existing interview (coming soon)', false)
  .action(async (domain: string | undefined, options: { resume: boolean }) => {
    try {
      await startInterview(domain, process.cwd(), options);
    } catch (error) {
      // Error already handled and logged in startInterview
      process.exit(1);
    }
  });

// List interviews subcommand
interviewCmd
  .command('list')
  .description('List all interviewed domains')
  .action(async () => {
    try {
      await listInterviews(process.cwd());
    } catch (error) {
      // Error already handled and logged in listInterviews
      process.exit(1);
    }
  });

// Make interviewCmd the default export for backward compatibility
export default interviewCmd;

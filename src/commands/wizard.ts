/**
 * Wizard Command Module
 *
 * Provides interactive guided help for the CLI.
 * The wizard asks "What do you want to do?" instead of listing commands.
 * Users select actions and the wizard executes them programmatically.
 */

import { Command } from 'commander';
import chalk from 'chalk';
import select from '@inquirer/select';
import confirm from '@inquirer/confirm';
import input from '@inquirer/input';
import { startInterview, listInterviews } from './interview.js';
import { generateDomain, validateDomain } from './generate.js';
import { installDomain, previewInstall } from './install.js';
import { runTutorial } from './tutorial.js';

/**
 * Main wizard action - shows interactive menu and executes selected action
 */
export async function showWizard(): Promise<void> {
  console.log('');
  console.log(chalk.bold.cyan('Welcome to Schema CLI Wizard'));
  console.log(chalk.dim('Let me help you find what you need.\n'));

  let continueWizard = true;

  while (continueWizard) {
    const action = await select({
      message: 'What would you like to do?',
      choices: [
        {
          name: 'Run the tutorial',
          description: 'Interactive walkthrough of the Schema workflow',
          value: 'tutorial',
        },
        {
          name: 'Create a new domain methodology',
          description: 'Start an interview to extract domain understanding',
          value: 'interview-start',
        },
        {
          name: 'List interviewed domains',
          description: 'See all domains you have interviewed',
          value: 'interview-list',
        },
        {
          name: 'Generate files for a domain',
          description: 'Generate methodology files from a domain model',
          value: 'generate',
        },
        {
          name: 'Validate a domain',
          description: 'Validate a domain model without writing files',
          value: 'validate',
        },
        {
          name: 'Install domain to Claude Code',
          description: 'Install generated methodology to Claude Code skills',
          value: 'install',
        },
        {
          name: 'Preview installation',
          description: 'See what would be installed without writing files',
          value: 'preview',
        },
        {
          name: 'Get help with a command',
          description: 'Show usage examples for commands',
          value: 'help',
        },
        {
          name: 'Exit',
          description: 'Close the wizard',
          value: 'exit',
        },
      ],
    });

    console.log('');

    // Execute the selected action
    switch (action) {
      case 'tutorial':
        await handleTutorial();
        break;
      case 'interview-start':
        await handleInterviewStart();
        break;
      case 'interview-list':
        await handleInterviewList();
        break;
      case 'generate':
        await handleGenerate();
        break;
      case 'validate':
        await handleValidate();
        break;
      case 'install':
        await handleInstall();
        break;
      case 'preview':
        await handlePreview();
        break;
      case 'help':
        await handleHelp();
        break;
      case 'exit':
        continueWizard = false;
        console.log(chalk.dim('Goodbye!\n'));
        break;
    }

    // Ask if user wants to continue (unless exiting)
    if (continueWizard) {
      console.log('');
      const shouldContinue = await confirm({
        message: 'Would you like to do something else?',
        default: true,
      });

      if (!shouldContinue) {
        continueWizard = false;
        console.log(chalk.dim('Goodbye!\n'));
      }
    }
  }
}

/**
 * Handle tutorial action
 */
async function handleTutorial(): Promise<void> {
  await runTutorial({ force: true });
}

/**
 * Handle interview start action
 */
async function handleInterviewStart(): Promise<void> {
  const domain = await input({
    message: 'Enter the domain name (e.g., "creative", "api-development"):',
    validate: (value: string) => value.trim().length > 0 || 'Domain name is required',
  });

  console.log('');
  await startInterview(domain, process.cwd(), { resume: false });
}

/**
 * Handle interview list action
 */
async function handleInterviewList(): Promise<void> {
  await listInterviews(process.cwd());
}

/**
 * Handle generate action
 */
async function handleGenerate(): Promise<void> {
  const domain = await input({
    message: 'Enter the domain name to generate:',
    validate: (value: string) => value.trim().length > 0 || 'Domain name is required',
  });

  console.log('');
  await generateDomain(domain, process.cwd(), { dryRun: false, useContent: false });
}

/**
 * Handle validate action
 */
async function handleValidate(): Promise<void> {
  const domain = await input({
    message: 'Enter the domain name to validate:',
    validate: (value: string) => value.trim().length > 0 || 'Domain name is required',
  });

  console.log('');
  await validateDomain(domain, process.cwd(), { useContent: false });
}

/**
 * Handle install action
 */
async function handleInstall(): Promise<void> {
  const domain = await input({
    message: 'Enter the domain name to install:',
    validate: (value: string) => value.trim().length > 0 || 'Domain name is required',
  });

  const useContent = await confirm({
    message: 'Use LLM-generated content?',
    default: false,
  });

  const force = await confirm({
    message: 'Overwrite existing files without prompting?',
    default: false,
  });

  console.log('');
  await installDomain(domain, { dryRun: false, force, useContent }, process.cwd());
}

/**
 * Handle preview action
 */
async function handlePreview(): Promise<void> {
  const domain = await input({
    message: 'Enter the domain name to preview:',
    validate: (value: string) => value.trim().length > 0 || 'Domain name is required',
  });

  console.log('');
  await previewInstall(domain, { useContent: false }, process.cwd());
}

/**
 * Handle help action - show command examples
 */
async function handleHelp(): Promise<void> {
  const command = await select({
    message: 'Which command do you need help with?',
    choices: [
      { name: 'interview', value: 'interview' },
      { name: 'generate', value: 'generate' },
      { name: 'install', value: 'install' },
    ],
  });

  console.log('');
  console.log(chalk.bold('Usage Examples:\n'));

  switch (command) {
    case 'interview':
      console.log(chalk.cyan('  schema interview start creative'));
      console.log(chalk.dim('  Start an interview for the "creative" domain\n'));
      console.log(chalk.cyan('  schema interview list'));
      console.log(chalk.dim('  List all interviewed domains\n'));
      console.log(chalk.dim('  Shortcut: schema interview creative (same as start)\n'));
      break;

    case 'generate':
      console.log(chalk.cyan('  schema generate creative'));
      console.log(chalk.dim('  Generate methodology files for the "creative" domain\n'));
      console.log(chalk.cyan('  schema generate --dry-run creative'));
      console.log(chalk.dim('  Validate without writing files\n'));
      console.log(chalk.cyan('  schema generate validate creative'));
      console.log(chalk.dim('  Validate the domain model\n'));
      break;

    case 'install':
      console.log(chalk.cyan('  schema install creative'));
      console.log(chalk.dim('  Install methodology to Claude Code skills directory\n'));
      console.log(chalk.cyan('  schema install --dry-run creative'));
      console.log(chalk.dim('  Preview what would be installed\n'));
      console.log(chalk.cyan('  schema install --force creative'));
      console.log(chalk.dim('  Overwrite existing files without prompting\n'));
      break;
  }

  console.log(chalk.dim('Run "schema wizard" for this interactive help.\n'));
}

/**
 * Wizard command for Commander.js
 */
export const wizardCmd = new Command('wizard')
  .description('Interactive guided help for Schema CLI')
  .action(async () => {
    try {
      await showWizard();
    } catch (error) {
      if (error instanceof Error) {
        console.error(chalk.red(`\nError: ${error.message}\n`));
      } else {
        console.error(chalk.red('\nAn unknown error occurred.\n'));
      }
      process.exit(1);
    }
  });

// Make wizardCmd the default export
export default wizardCmd;

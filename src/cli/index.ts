/**
 * Main CLI Entry Point
 *
 * Organizes CLI commands into workflow-based namespaces with backward compatibility.
 * Each workflow (interview, generate, install) has its own command group.
 * Flat command names work as aliases for backward compatibility.
 */

import { Command } from 'commander';
import chalk from 'chalk';
import select from '@inquirer/select';
import { interviewCmd } from '../commands/interview.js';
import { generateCmd } from '../commands/generate.js';
import { installCmd } from '../commands/install.js';
import { wizardCmd } from '../commands/wizard.js';
import { tutorialCmd } from '../commands/tutorial.js';
import { isFirstRun, markTutorialComplete } from './config.js';
import { runTutorial } from '../commands/tutorial.js';

const PACKAGE_VERSION = '0.1.0';

// Main program
export const program = new Command();

program
  .name('schema')
  .description('Generate domain-specific methodology implementations for Claude Code')
  .version(PACKAGE_VERSION)
  .addHelpText('after', '\nRun "schema wizard" for interactive guided help.\n');

// =============================================================================
// Workflow Command Groups (new namespace structure)
// =============================================================================

// Add interview workflow group
program.addCommand(interviewCmd);

// Add generate workflow group
program.addCommand(generateCmd);

// Add install workflow group
program.addCommand(installCmd);

// Add wizard command
program.addCommand(wizardCmd);

// Add tutorial command
program.addCommand(tutorialCmd);

// =============================================================================
// First-run detection
// =============================================================================

/**
 * Handle first-run experience
 *
 * Shows tutorial prompt when schema is run with no args and user hasn't completed tutorial.
 */
async function handleFirstRun(): Promise<boolean> {
  // Only trigger on bare command (no args besides executable path)
  if (process.argv.length > 2) {
    return false;
  }

  if (!isFirstRun()) {
    return false;
  }

  // Show first-run prompt
  console.log('');
  console.log(chalk.bold('Welcome to Schema!'));
  console.log('');
  console.log(chalk.dim('It looks like this is your first time using Schema.'));
  console.log(chalk.dim('Would you like to run the interactive tutorial?'));
  console.log('');

  const choice = await select({
    message: 'What would you like to do?',
    choices: [
      {
        name: 'Yes, run the tutorial',
        description: 'Walk through the complete Schema workflow with a guided example',
        value: 'tutorial',
      },
      {
        name: 'Skip, I will explore myself',
        description: 'Mark tutorial as complete and use the wizard to explore',
        value: 'skip',
      },
      {
        name: 'Run tutorial later',
        description: 'Exit now. You can run "schema tutorial" anytime',
        value: 'later',
      },
    ],
  });

  console.log('');

  switch (choice) {
    case 'tutorial':
      await runTutorial();
      return true;

    case 'skip':
      markTutorialComplete();
      console.log(chalk.dim('Tutorial marked as complete.'));
      console.log(chalk.dim('Run "schema wizard" to explore available commands.\n'));
      return true;

    case 'later':
      console.log(chalk.dim('No problem! Run "schema tutorial" when you are ready.\n'));
      return true;

    default:
      return false;
  }
}

// =============================================================================
// Backward Compatibility Enhancement
// =============================================================================

// For backward compatibility with the original "schema interview [domain]" pattern:
// When interview is called directly (without subcommand), delegate to "interview start"
interviewCmd.action(async (domain: string | undefined) => {
  // Find the start subcommand and delegate to it
  const startCmd = interviewCmd.commands.find((c: Command) => c.name() === 'start');
  if (startCmd) {
    await startCmd.parseAsync([domain || ''].filter(Boolean), { from: 'user' });
  }
});

// Add resume option to the interview command for backward compatibility
interviewCmd.option('-r, --resume', 'Resume an existing interview (coming soon)', false);

// =============================================================================
// Help enhancement for workflow groups
// =============================================================================

program.showHelpAfterError(true);
program.configureHelp({
  sortSubcommands: true,
  showGlobalOptions: true,
});

// =============================================================================
// Parse and execute
// =============================================================================

// Only parse if this is the main module (allows for testing)
if (import.meta.url === `file://${process.argv[1]}` || process.argv[1].endsWith('/schema')) {
  (async () => {
    // Handle first-run experience before parsing
    const firstRunHandled = await handleFirstRun();

    // If first-run was handled and user chose an action, exit after completion
    // Otherwise, proceed with normal command parsing
    if (!firstRunHandled || process.argv.length > 2) {
      await program.parseAsync(process.argv);
    }
  })().catch((error) => {
    console.error('Error:', error.message);
    process.exit(1);
  });
}

export default program;

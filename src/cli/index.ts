/**
 * Main CLI Entry Point
 *
 * Organizes CLI commands into workflow-based namespaces with backward compatibility.
 * Each workflow (interview, generate, install) has its own command group.
 * Flat command names work as aliases for backward compatibility.
 */

import { Command } from 'commander';
import { interviewCmd } from '../commands/interview.js';
import { generateCmd } from '../commands/generate.js';
import { installCmd } from '../commands/install.js';
import { wizardCmd } from '../commands/wizard.js';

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
  program.parseAsync(process.argv).catch((error) => {
    console.error('Error:', error.message);
    process.exit(1);
  });
}

export default program;

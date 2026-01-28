/**
 * Contextual Hint System
 *
 * Provides contextual next-step hints after command execution.
 * Hints are displayed subtly with chalk.dim() to avoid clutter.
 */

import chalk from 'chalk';

/**
 * Possible states for hint context
 */
export type HintState = 'success' | 'error' | 'partial' | 'collision' | 'empty' | 'missing-model';

/**
 * Context for hint display
 */
export interface HintContext {
  /** Which command was run (e.g., 'interview/start', 'generate', 'install') */
  command: string;
  /** State of the command execution */
  state: HintState;
  /** Optional next steps to display as bulleted list */
  nextSteps?: string[];
  /** Optional domain name for domain-specific hints */
  domain?: string;
}

/**
 * Hint registry mapping command:state to hint messages
 */
export type HintRegistry = Record<string, string>;

/**
 * Core hint mappings for common command flows
 */
export const HINTS: HintRegistry = {
  // Interview workflow hints
  'interview/start:success': 'Next: Generate methodology files with {bold}schema generate <domain>{reset}',
  'interview/start:error': 'Check your ANTHROPIC_API_KEY and try again',
  'interview/start:partial': 'Resume coming soon - run with a new domain name for now',

  // Generate workflow hints
  'generate:success': 'Next: Install to Claude Code with {bold}schema install <domain>{reset}',
  'generate:error': 'Ensure you have interviewed this domain first: {bold}schema interview <domain>{reset}',
  'generate:missing-model': 'Run {bold}schema interview <domain>{reset} to create a domain model',
  'generate:partial': 'Some files generated - check errors above',

  // Install workflow hints
  'install:success': '{green}Installed! Restart Claude Code to see changes.{reset}',
  'install:error': 'Use {bold}--dry-run{reset} to preview or {bold}--force{reset} to overwrite',
  'install:collision': 'Use {bold}--dry-run{reset} to preview or {bold}--force{reset} to overwrite',
  'install:partial': 'Installation partial - check warnings above',

  // List command hints
  'interview/list:empty': 'Run {bold}schema interview start <domain>{reset} to create one',

  // Validate command hints
  'generate/validate:success': 'Domain model is valid. Ready to install with {bold}schema install <domain>{reset}',
  'generate/validate:error': 'Fix validation errors before installing',

  // Preview command hints
  'install/preview:success': 'Preview complete. Run {bold}schema install <domain>{reset} to install',
  'install/preview:collision': 'Use {bold}--force{reset} to overwrite existing files',
};

/**
 * Display a contextual hint
 *
 * @param context - Hint context including command and state
 */
export function showHint(context: HintContext): void {
  const key = `${context.command}:${context.state}`;
  let hint = HINTS[key];

  // If no specific hint, try a generic command hint
  if (!hint) {
    const genericKey = `${context.command.split('/')[0]}:${context.state}`;
    hint = HINTS[genericKey];
  }

  // If still no hint, don't display anything
  if (!hint) {
    return;
  }

  // Replace placeholders with actual values
  let displayHint = hint
    .replace('{bold}', chalk.bold(''))
    .replace('{reset}', chalk.reset())
    .replace('{green}', chalk.green(''))
    .replace(/<domain>/g, context.domain ? chalk.cyan(context.domain) : '<domain>');

  // Display the hint with subtle styling
  console.log('');
  console.log(chalk.dim(displayHint));

  // Display next steps if provided
  if (context.nextSteps && context.nextSteps.length > 0) {
    console.log('');
    for (const step of context.nextSteps) {
      console.log(chalk.dim(`  → ${step}`));
    }
    console.log('');
  }
}

/**
 * Create a hint context for a command
 *
 * @param command - Command name
 * @param state - Execution state
 * @param domain - Optional domain name
 * @returns Hint context
 */
export function createHintContext(
  command: string,
  state: HintState,
  domain?: string
): HintContext {
  return { command, state, domain };
}

/**
 * Add next steps to a hint context
 *
 * @param context - Existing hint context
 * @param nextSteps - Array of next step descriptions
 * @returns Updated hint context
 */
export function withNextSteps(
  context: HintContext,
  nextSteps: string[]
): HintContext {
  return { ...context, nextSteps };
}

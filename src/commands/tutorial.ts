/**
 * Tutorial Command Module
 *
 * Provides an interactive first-run tutorial for new users.
 * The tutorial walks through the complete Schema workflow:
 * 1. Interview (with preset answers)
 * 2. Generate (creates real files)
 * 3. Install (installs to skills directory)
 * 4. Verify (checks files exist)
 * 5. Cleanup (removes all tutorial artifacts)
 *
 * Progressive disclosure: Tutorial demonstrates basic workflow.
 * Advanced features exist but aren't explained.
 */

import { Command } from 'commander';
import chalk from 'chalk';
import select from '@inquirer/select';
import confirm from '@inquirer/confirm';
import ora from 'ora';
import * as fs from 'node:fs/promises';
import * as path from 'node:path';
import type { DomainModelIR } from '../interview/types.js';
import type { GeneratedFile } from '../installation/types.js';
import { saveDomainModel } from '../utils/fs.js';
import { generateMethodology } from '../generation/orchestrator.js';
import { installFiles } from '../installation/installer.js';
import { resolveInstallPath } from '../installation/paths.js';
import { isFirstRun, markTutorialComplete } from '../cli/config.js';

/**
 * Tutorial domain preset with pre-defined answers for interview
 */
export interface TutorialDomain {
  /** Display name for selection */
  name: string;
  /** Brief description of what this domain represents */
  description: string;
  /** Pre-defined domain model IR (bypasses interview) */
  presetModel: DomainModelIR;
}

/**
 * Result of tutorial workflow execution
 */
interface TutorialResult {
  success: boolean;
  domain: string;
  filesGenerated: string[];
  filesInstalled: string[];
  error?: string;
}

/**
 * Three preset domains for the tutorial
 * Each represents a different cognitive mode (personal, planning, goal-oriented)
 */
const TUTORIAL_DOMAINS: TutorialDomain[] = [
  {
    name: 'Personal Task Management',
    description: 'Simple, relatable domain for organizing daily tasks and projects',
    presetModel: {
      meta: {
        domainName: 'personal-tasks',
        generatedAt: new Date(),
        schemaVersion: '0.1.0',
      },
      concepts: {
        project: {
          name: 'Project',
          synonyms: ['project', 'task list', 'to-do list'],
          description: 'A collection of related tasks that you want to accomplish',
        },
        unit: {
          name: 'Task',
          synonyms: ['task', 'item', 'to-do'],
          description: 'A single action item that can be completed',
          completionCriteria: ['Task is marked as done', 'Required subtasks are completed'],
        },
        phase: {
          name: 'Stage',
          synonyms: ['stage', 'step', 'phase'],
          description: 'The status of a task as it progresses',
          ordering: ['Backlog', 'In Progress', 'Review', 'Done'],
        },
        artifact: {
          name: 'Task Record',
          synonyms: ['task record', 'item', 'card'],
          description: 'The persistent record of a task and its details',
          formats: ['markdown', 'json', 'text'],
        },
        degradation: {
          name: 'Staleness',
          synonyms: ['stale', 'outdated', 'dormant'],
          description: 'Tasks that haven been updated in a long time may become irrelevant',
          sources: ['Changed priorities', 'Missed deadlines', 'Lost context'],
        },
        verification: {
          name: 'Review',
          synonyms: ['review', 'check', 'verification'],
          description: 'Checking that a task is complete and correct',
          methods: ['Self-review', 'Peer review', 'Checklist validation'],
          frequency: 'On completion and periodically for ongoing tasks',
        },
      },
      examples: [
        'I use projects to organize related tasks',
        'Each task has a clear completion criteria',
        'Tasks move through stages from backlog to done',
      ],
    },
  },
  {
    name: 'Event Planning',
    description: 'Multi-step process domain for organizing events and gatherings',
    presetModel: {
      meta: {
        domainName: 'event-planning',
        generatedAt: new Date(),
        schemaVersion: '0.1.0',
      },
      concepts: {
        project: {
          name: 'Event',
          synonyms: ['event', 'gathering', 'function'],
          description: 'A coordinated gathering with a specific purpose and attendees',
        },
        unit: {
          name: 'Activity',
          synonyms: ['activity', 'item', 'task'],
          description: 'A single actionable item needed for the event',
          completionCriteria: ['Activity is scheduled', 'Resources are allocated', 'Owner is assigned'],
        },
        phase: {
          name: 'Planning Phase',
          synonyms: ['phase', 'stage', 'step'],
          description: 'The stage of event preparation',
          ordering: ['Concept', 'Planning', 'Promotion', 'Execution', 'Follow-up'],
        },
        artifact: {
          name: 'Plan Document',
          synonyms: ['plan', 'document', 'checklist'],
          description: 'The written record of event plans and arrangements',
          formats: ['document', 'spreadsheet', 'checklist'],
        },
        degradation: {
          name: 'Plan Drift',
          synonyms: ['drift', 'scope creep', 'changes'],
          description: 'Event plans can change over time causing misalignment',
          sources: ['Budget changes', 'Venue constraints', 'Attendee count changes'],
        },
        verification: {
          name: 'Walkthrough',
          synonyms: ['walkthrough', 'rehearsal', 'check'],
          description: 'Verifying that all event elements are ready',
          methods: ['Site walkthrough', 'Run-through', 'Vendor check'],
          frequency: 'Before event and during setup',
        },
      },
      examples: [
        'Events require coordinating many activities',
        'Planning happens in phases from concept to execution',
        'Walkthroughs verify everything is ready',
      ],
    },
  },
  {
    name: 'Habit Tracking',
    description: 'Goal-oriented domain for building and maintaining personal habits',
    presetModel: {
      meta: {
        domainName: 'habit-tracking',
        generatedAt: new Date(),
        schemaVersion: '0.1.0',
      },
      concepts: {
        project: {
          name: 'Habit Plan',
          synonyms: ['habit plan', 'routine', 'program'],
          description: 'A structured approach to building new habits or breaking old ones',
        },
        unit: {
          name: 'Habit',
          synonyms: ['habit', 'practice', 'routine'],
          description: 'A repeated behavior that you want to establish or change',
          completionCriteria: ['Performed consistently for set period', 'Tracked in journal'],
        },
        phase: {
          name: 'Habit Stage',
          synonyms: ['stage', 'phase', 'step'],
          description: 'The progression of habit formation',
          ordering: ['Commitment', 'Building', 'Maintenance', 'Mastery'],
        },
        artifact: {
          name: 'Tracker',
          synonyms: ['tracker', 'log', 'journal'],
          description: 'The record of habit performance over time',
          formats: ['checklist', 'calendar', 'chart'],
        },
        degradation: {
          name: 'Slippage',
          synonyms: ['slippage', 'regression', 'backsliding'],
          description: 'Habits can weaken when not consistently practiced',
          sources: ['Missed days', 'Life disruptions', 'Loss of motivation'],
        },
        verification: {
          name: 'Reflection',
          synonyms: ['reflection', 'review', 'assessment'],
          description: 'Periodic assessment of habit progress and challenges',
          methods: ['Weekly reflection', 'Progress review', 'Journaling'],
          frequency: 'Weekly or monthly',
        },
      },
      examples: [
        'Habits are built through consistent repetition',
        'Tracking helps maintain consistency',
        'Reflection ensures continued progress',
      ],
    },
  },
];

/**
 * Select a tutorial domain from the available presets
 */
async function selectTutorialDomain(): Promise<TutorialDomain> {
  const choice = await select({
    message: 'Choose a domain to explore:',
    choices: TUTORIAL_DOMAINS.map((domain) => ({
      name: domain.name,
      description: domain.description,
      value: domain.name,
    })),
  });

  const selected = TUTORIAL_DOMAINS.find((d) => d.name === choice);
  if (!selected) {
    throw new Error('Selected domain not found');
  }
  return selected;
}

/**
 * Show welcome message for the tutorial
 */
function showWelcome(): void {
  console.log('');
  console.log(chalk.bold('Welcome to Schema!'));
  console.log('');
  console.log(chalk.dim('This tutorial will walk you through the complete Schema workflow:'));
  console.log(chalk.dim('  1. Interview - Extract domain understanding'));
  console.log(chalk.dim('  2. Generate - Create methodology files'));
  console.log(chalk.dim('  3. Install - Add to Claude Code skills'));
  console.log(chalk.dim('  4. Verify - Check everything works'));
  console.log(chalk.dim('  5. Cleanup - Remove tutorial artifacts'));
  console.log('');
  console.log(chalk.dim('This will take 5-10 minutes.'));
  console.log('');
}

/**
 * Show step header with consistent formatting
 */
function showStep(step: number, title: string): void {
  console.log('');
  console.log(chalk.cyan(`=== Step ${step}: ${title} ===`));
  console.log('');
}

/**
 * Execute the tutorial workflow with a selected domain
 *
 * This bypasses the interactive interview by using preset answers.
 * Instead of runInterview with interactive prompts, we directly save the preset IR.
 */
export async function executeWorkflow(domain: TutorialDomain): Promise<TutorialResult> {
  const result: TutorialResult = {
    success: false,
    domain: domain.presetModel.meta.domainName,
    filesGenerated: [],
    filesInstalled: [],
  };

  const projectDir = process.cwd();
  const domainName = domain.presetModel.meta.domainName;

  try {
    // Step 1: Interview (save preset model)
    showStep(1, 'Interview');
    console.log(chalk.dim('In a real interview, Schema would ask questions to understand'));
    console.log(chalk.dim('your domain. For this tutorial, we are using a preset.'));
    console.log(chalk.dim(''));
    console.log(chalk.dim(`Domain: ${chalk.bold(domain.name)}`));
    console.log(chalk.dim(`Description: ${domain.description}`));
    console.log('');

    const spinner = ora('Saving domain model...').start();
    await saveDomainModel(domain.presetModel, projectDir);
    spinner.succeed('Domain model saved');

    // Step 2: Generate
    showStep(2, 'Generate');
    console.log(chalk.dim('Schema generates methodology files from the domain model.'));
    console.log(chalk.dim('These files help Claude Code work effectively in your domain.'));
    console.log('');

    const genSpinner = ora('Generating methodology files...').start();
    const genResult = await generateMethodology(domainName, projectDir, {
      dryRun: false,
      useContent: false,
    });

    if (genResult.errors.length > 0) {
      genSpinner.fail('Generation had errors');
      result.error = `Generation failed: ${genResult.errors.map(e => e.message).join(', ')}`;
      return result;
    }

    result.filesGenerated = genResult.generated;
    genSpinner.succeed(`Generated ${genResult.generated.length} files`);

    // Show what was generated
    console.log(chalk.dim('Files generated:'));
    for (const file of genResult.generated) {
      console.log(chalk.dim(`  ${path.basename(file)}`));
    }

    // Step 3: Install
    showStep(3, 'Install');
    console.log(chalk.dim('Installing methodology files to Claude Code skills directory.'));
    console.log(chalk.dim('This makes the domain available to Claude Code.'));
    console.log('');

    // Read generated files for installation
    const sanitizedDomain = domainName.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
    const generatedDir = path.join(projectDir, '.planning', 'generated', sanitizedDomain);

    const installSpinner = ora('Installing files...').start();

    // Convert generated files to installable format
    const filesToInstall: GeneratedFile[] = await Promise.all(
      genResult.generated.map(async (filePath): Promise<GeneratedFile> => {
        const content = await fs.readFile(filePath, 'utf-8');
        const relativePath = path.relative(generatedDir, filePath).replace(/\\/g, '/');

        // Determine file type
        let type: GeneratedFile['type'] = 'other';
        if (relativePath.endsWith('.md') && path.basename(relativePath) === 'SKILL.md') {
          type = 'skill';
        } else if (relativePath.includes('/agents/') && relativePath.endsWith('.md')) {
          type = 'agent';
        } else if (relativePath.includes('/hooks/') && relativePath.endsWith('.json')) {
          type = 'hook';
        } else if (relativePath.includes('/states/') && relativePath.endsWith('.md')) {
          type = 'state';
        }

        return {
          relativePath,
          content,
          type,
        };
      })
    );

    const installResult = await installFiles({
      domain: domainName,
      files: filesToInstall,
      overwrite: true,
      global: true,
    });

    if (!installResult.success) {
      installSpinner.fail('Installation failed');
      result.error = `Installation failed: ${installResult.errors.join(', ')}`;
      return result;
    }

    result.filesInstalled = installResult.installed;
    installSpinner.succeed(`Installed ${installResult.installed.length} files`);

    // Step 4: Verify
    showStep(4, 'Verify');
    console.log(chalk.dim('Verifying that files were created correctly...'));
    console.log('');

    const verifySpinner = ora('Checking files...').start();

    // Check domain model exists
    const domainModelPath = path.join(projectDir, '.planning', 'domains', domainName, 'model.md');
    const domainModelExists = await fs.access(domainModelPath).then(() => true).catch(() => false);

    // Check generated files exist
    const generatedFilesExist = await Promise.all(
      genResult.generated.map(f => fs.access(f).then(() => true).catch(() => false))
    );

    // Check installed files exist
    const installedFilesExist = await Promise.all(
      installResult.installed.map(f => fs.access(f).then(() => true).catch(() => false))
    );

    const allExist = domainModelExists && generatedFilesExist.every(e => e) && installedFilesExist.every(e => e);

    if (allExist) {
      verifySpinner.succeed('All files verified');
    } else {
      verifySpinner.warn('Some files missing, but tutorial can continue');
    }

    // Step 5: Cleanup
    showStep(5, 'Cleanup');
    console.log(chalk.dim('Cleaning up tutorial artifacts...'));
    console.log('');

    const cleanupSpinner = ora('Removing tutorial files...').start();
    await cleanupTutorialDomain(domainName, projectDir);
    cleanupSpinner.succeed('Tutorial artifacts removed');

    result.success = true;
    return result;

  } catch (error) {
    result.error = error instanceof Error ? error.message : String(error);
    return result;
  }
}

/**
 * Clean up all tutorial artifacts for a domain
 *
 * Removes:
 * - .planning/domains/{domain}/
 * - .planning/generated/{domain}/
 * - Installed files from skills directory
 */
export async function cleanupTutorialDomain(domain: string, projectDir: string): Promise<void> {
  const sanitizedDomain = domain.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');

  const pathsToRemove = [
    path.join(projectDir, '.planning', 'domains', sanitizedDomain),
    path.join(projectDir, '.planning', 'generated', sanitizedDomain),
  ];

  // Remove planning artifacts
  for (const dirPath of pathsToRemove) {
    try {
      await fs.rm(dirPath, { recursive: true, force: true });
    } catch {
      // Ignore errors - directory may not exist
    }
  }

  // Remove installed files from skills directory
  const targetPath = resolveInstallPath(domain, { global: true });
  const skillFile = path.join(targetPath, `${sanitizedDomain}.md`);

  try {
    await fs.unlink(skillFile);
  } catch {
    // File may not exist or be in a different location
  }
}

/**
 * Show completion message
 */
function showCompletion(): void {
  console.log('');
  console.log(chalk.green('Tutorial complete!'));
  console.log('');
  console.log(chalk.dim('You now understand the Schema workflow:'));
  console.log(chalk.dim('  1. Interview to extract domain understanding'));
  console.log(chalk.dim('  2. Generate methodology files'));
  console.log(chalk.dim('  3. Install to Claude Code skills'));
  console.log('');
  console.log(chalk.yellow('Advanced features are available.'));
  console.log(chalk.dim('Use the wizard to explore more options:'));
  console.log(chalk.dim('  schema wizard'));
  console.log('');
}

/**
 * Main tutorial runner
 *
 * @param options - Tutorial options
 */
export async function runTutorial(options: { force?: boolean } = {}): Promise<void> {
  // Check if already completed
  if (!options.force && !isFirstRun()) {
    const shouldRerun = await confirm({
      message: 'You have already completed the tutorial. Run it again?',
      default: false,
    });

    if (!shouldRerun) {
      console.log(chalk.dim('\nTutorial skipped. Run "schema wizard" to explore.\n'));
      return;
    }
  }

  showWelcome();

  // Select domain
  const selectedDomain = await selectTutorialDomain();

  // Execute workflow
  const result = await executeWorkflow(selectedDomain);

  if (result.success) {
    showCompletion();
    markTutorialComplete();
  } else {
    console.log('');
    console.log(chalk.red('Tutorial encountered an error:'));
    console.log(chalk.dim(result.error || 'Unknown error'));
    console.log('');
    console.log(chalk.dim('You can try again with: schema tutorial --force'));
    console.log('');

    // Clean up any partial artifacts
    await cleanupTutorialDomain(result.domain, process.cwd());
  }
}

/**
 * Tutorial command for Commander.js
 */
export const tutorialCmd = new Command('tutorial')
  .description('Run the interactive Schema tutorial')
  .option('-f, --force', 'Re-run the tutorial even if already completed', false)
  .action(async (options: { force: boolean }) => {
    try {
      await runTutorial(options);
    } catch (error) {
      if (error instanceof Error) {
        console.error(chalk.red(`\nError: ${error.message}\n`));
      } else {
        console.error(chalk.red('\nAn unknown error occurred.\n'));
      }
      process.exit(1);
    }
  });

// Make tutorialCmd the default export
export default tutorialCmd;

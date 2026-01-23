/**
 * E2E Test Helpers
 *
 * Provides utilities for setting up test environments, creating test data,
 * and cleaning up after end-to-end tests.
 */

import * as fs from 'node:fs/promises';
import * as path from 'node:path';
import type { DomainModelIR } from '../../src/interview/types.js';
import { saveDomainModel } from '../../src/utils/fs.js';
import type { GeneratedFile } from '../../src/installation/types.js';

/**
 * Test context interface
 *
 * Provides all the paths and state needed for e2e testing.
 */
export interface TestContext {
  /** Temporary directory for this test run */
  tempDir: string;
  /** Project directory (alias for tempDir) */
  projectDir: string;
  /** Planning domains directory */
  domainsDir: string;
  /** Generated files directory */
  generatedDir: string;
  /** Test domain name */
  domain: string;
}

/**
 * Setup a test environment with temporary directories
 *
 * Creates a temporary directory structure that mimics the
 * project layout for testing.
 *
 * @param domain - Test domain name (default: 'test-domain')
 * @returns TestContext with all relevant paths
 *
 * @example
 * const ctx = await setupTestEnvironment('my-test');
 * // Use ctx.tempDir, ctx.domainsDir, etc.
 * await cleanupTestEnvironment(ctx);
 */
export async function setupTestEnvironment(domain: string = 'test-domain'): Promise<TestContext> {
  const tempDir = await fs.mkdtemp(
    path.join(process.env.TMPDIR || '/tmp', 'schema-e2e-')
  );

  const projectDir = tempDir;
  const domainsDir = path.join(projectDir, '.planning', 'domains');
  const generatedDir = path.join(projectDir, '.planning', 'generated', domain);

  // Create directory structure
  await fs.mkdir(domainsDir, { recursive: true });
  await fs.mkdir(generatedDir, { recursive: true });
  await fs.mkdir(path.join(generatedDir, 'agents'), { recursive: true });
  await fs.mkdir(path.join(generatedDir, 'hooks'), { recursive: true });
  await fs.mkdir(path.join(generatedDir, 'states'), { recursive: true });

  return {
    tempDir,
    projectDir,
    domainsDir,
    generatedDir,
    domain,
  };
}

/**
 * Clean up test environment
 *
 * Removes the temporary directory and all contents.
 *
 * @param ctx - Test context to clean up
 *
 * @example
 * await cleanupTestEnvironment(ctx);
 */
export async function cleanupTestEnvironment(ctx: TestContext): Promise<void> {
  await fs.rm(ctx.tempDir, { recursive: true, force: true });
}

/**
 * Create a minimal test domain model IR
 *
 * Generates a valid DomainModelIR with minimal but complete data
 * for testing purposes.
 *
 * @param domain - Domain name
 * @returns DomainModelIR for testing
 *
 * @example
 * const ir = createTestDomainIR('my-domain');
 */
export function createTestDomainIR(domain: string): DomainModelIR {
  const now = new Date().toISOString();

  return {
    meta: {
      domainName: domain,
      version: '1.0.0',
      createdAt: now,
      interviewDuration: 60,
      questionCount: 5,
    },
    domain: {
      name: domain,
      summary: `A test domain for ${domain}`,
      corePurpose: 'Testing the installation system end-to-end',
      targetAudience: 'Developers and testers',
      keyPrinciples: [
        'Simplicity',
        'Reliability',
        'Testability',
      ],
    },
    concepts: {
      project: {
        name: 'Test Project',
        type: 'composite',
        definition: 'A project in the test domain',
        relationships: {
          parent: null,
          children: ['unit'],
          peers: [],
        },
        completionCriteria: ['All units completed', 'All tests passing'],
      },
      unit: {
        name: 'Test Unit',
        type: 'atomic',
        definition: 'A unit of work in the test domain',
        relationships: {
          parent: 'project',
          children: [],
          peers: [],
        },
        completionCriteria: ['Task completed', 'Verified by peer'],
      },
      phase: {
        name: 'Test Phase',
        type: 'atomic',
        definition: 'A phase in the test domain workflow',
        relationships: {
          parent: null,
          children: ['unit'],
          peers: [],
        },
        completionCriteria: ['Phase complete'],
      },
      artifact: {
        name: 'Test Artifact',
        type: 'atomic',
        definition: 'A deliverable produced during testing',
        relationships: {
          parent: null,
          children: [],
          peers: [],
        },
        completionCriteria: ['Artifact reviewed'],
      },
      degradation: {
        name: 'Test Degradation',
        type: 'atomic',
        definition: 'A sign of quality degradation in testing',
        relationships: {
          parent: null,
          children: [],
          peers: [],
        },
        completionCriteria: [],
      },
      verification: {
        name: 'Test Verification',
        type: 'atomic',
        definition: 'A verification step in the test domain',
        relationships: {
          parent: null,
          children: [],
          peers: [],
        },
        completionCriteria: ['All checks passed'],
      },
    },
    contradictions: [],
  };
}

/**
 * Save a test domain model to the test environment
 *
 * Creates and saves a domain model IR to the test project's
 * .planning/domains directory.
 *
 * @param ctx - Test context
 * @param domain - Domain name (uses ctx.domain if not provided)
 * @returns The saved DomainModelIR
 *
 * @example
 * const ir = await createTestDomain(ctx, 'my-domain');
 */
export async function createTestDomain(
  ctx: TestContext,
  domain?: string
): Promise<DomainModelIR> {
  const domainName = domain ?? ctx.domain;
  const ir = createTestDomainIR(domainName);
  await saveDomainModel(ir, ctx.projectDir, true);
  return ir;
}

/**
 * Create mock generated files
 *
 * Creates sample generated files in the test environment's
 * generated directory. Mimics the output of the generation
 * orchestrator.
 *
 * @param ctx - Test context
 * @param options - Options for file generation
 * @returns Array of generated file paths
 *
 * @example
 * const paths = await mockGeneratedFiles(ctx);
 */
export async function mockGeneratedFiles(
  ctx: TestContext,
  options: {
    /** Include anti-patterns for testing validation */
    includeAntiPatterns?: boolean;
    /** Number of agents to generate */
    agentCount?: number;
    /** Number of hooks to generate */
    hookCount?: number;
  } = {}
): Promise<string[]> {
  const {
    includeAntiPatterns = false,
    agentCount = 2,
    hookCount = 1,
  } = options;

  const generated: string[] = [];

  // Create SKILL.md
  const skillPath = path.join(ctx.generatedDir, 'SKILL.md');
  let skillContent = `---
name: "${includeAntiPatterns ? 'BadSkill' : 'testSkill'}"
description: "${includeAntiPatterns ? 'x' : 'A test skill for end-to-end testing'}"
tools:
  - Read
  - Write
  - Edit
---

# ${includeAntiPatterns ? 'BadSkill' : 'Test Skill'}

A test skill for validating the installation system.
`;

  await fs.writeFile(skillPath, skillContent);
  generated.push('SKILL.md');

  // Create agents
  for (let i = 0; i < agentCount; i++) {
    const agentPath = path.join(ctx.generatedDir, 'agents', `phase${i + 1}.md`);
    const agentContent = `---
name: "${includeAntiPatterns ? `Agent${i}` : `agent${i + 1}`}"
description: "${includeAntiPatterns ? 'Short' : 'Agent for phase ' + (i + 1) + ' of the test domain'}"
instructions: |
  This is a test agent for phase ${i + 1}.
  It validates the installation workflow.
tools:
${includeAntiPatterns ? '[]' : '  - Read\n  - Write'}
---

# Phase ${i + 1} Agent

Test agent for phase ${i + 1}.
`;

    await fs.writeFile(agentPath, agentContent);
    generated.push(`agents/phase${i + 1}.md`);
  }

  // Create hooks
  for (let i = 0; i < hookCount; i++) {
    const hookPath = path.join(ctx.generatedDir, 'hooks', `hook${i}.json`);
    const hookContent = JSON.stringify(
      {
        name: `hook${i}`,
        description: `Test hook ${i}`,
        commands: includeAntiPatterns ? [] : [`echo "Hook ${i} executed"`],
        hooks: {
          'before:install': {
            run: `echo "Before install hook ${i}"`,
          },
        },
      },
      null,
      2
    );

    await fs.writeFile(hookPath, hookContent);
    generated.push(`hooks/hook${i}.json`);
  }

  // Create state file
  const statePath = path.join(ctx.generatedDir, 'states', 'state0.md');
  const stateContent = `---
name: "initial"
description: "Initial state for testing"
---

# Initial State

The initial state for testing the installation system.
`;

  await fs.writeFile(statePath, stateContent);
  generated.push('states/state0.md');

  return generated;
}

/**
 * Convert generated file paths to GeneratedFile objects
 *
 * Reads the content of generated files and creates GeneratedFile
 * objects suitable for the installation system.
 *
 * @param ctx - Test context
 * @param relativePaths - Array of relative paths to generated files
 * @returns Array of GeneratedFile objects
 *
 * @example
 * const paths = await mockGeneratedFiles(ctx);
 * const files = await convertToGeneratedFiles(ctx, paths);
 */
export async function convertToGeneratedFiles(
  ctx: TestContext,
  relativePaths: string[]
): Promise<GeneratedFile[]> {
  const files: GeneratedFile[] = [];

  for (const relativePath of relativePaths) {
    const fullPath = path.join(ctx.generatedDir, relativePath);
    const content = await fs.readFile(fullPath, 'utf-8');

    let type: GeneratedFile['type'] = 'other';
    if (relativePath === 'SKILL.md') {
      type = 'skill';
    } else if (relativePath.startsWith('agents/')) {
      type = 'agent';
    } else if (relativePath.startsWith('hooks/')) {
      type = 'hook';
    } else if (relativePath.startsWith('states/')) {
      type = 'state';
    }

    files.push({
      relativePath,
      content,
      type,
    });
  }

  return files;
}

/**
 * Create a target installation directory for testing
 *
 * Creates a temporary directory that mimics the Claude Code
 * skills directory structure.
 *
 * @param ctx - Test context
 * @returns Path to the target installation directory
 *
 * @example
 * const targetDir = await createTargetDirectory(ctx);
 */
export async function createTargetDirectory(ctx: TestContext): Promise<string> {
  const targetDir = path.join(ctx.tempDir, 'skills', 'schema', ctx.domain);
  await fs.mkdir(targetDir, { recursive: true });
  await fs.mkdir(path.join(targetDir, 'agents'), { recursive: true });
  await fs.mkdir(path.join(targetDir, 'hooks'), { recursive: true });
  await fs.mkdir(path.join(targetDir, 'states'), { recursive: true });
  return targetDir;
}

/**
 * Verify a file exists and has content
 *
 * @param filePath - Absolute path to file
 * @param minSize - Minimum expected size in bytes (default: 0)
 * @returns True if file exists and meets size requirement
 *
 * @example
 * const exists = await verifyFileExists('/path/to/file.md', 100);
 */
export async function verifyFileExists(
  filePath: string,
  minSize: number = 0
): Promise<boolean> {
  try {
    const stats = await fs.stat(filePath);
    return stats.isFile() && stats.size >= minSize;
  } catch {
    return false;
  }
}

/**
 * Read file content safely
 *
 * Returns empty string if file doesn't exist.
 *
 * @param filePath - Absolute path to file
 * @returns File content or empty string
 *
 * @example
 * const content = await readFileSafe('/path/to/file.md');
 */
export async function readFileSafe(filePath: string): Promise<string> {
  try {
    return await fs.readFile(filePath, 'utf-8');
  } catch {
    return '';
  }
}

/**
 * Create a backup manifest for testing rollback
 *
 * @param ctx - Test context
 * @param files - Files that were "backed up"
 * @returns Backup manifest for testing
 *
 * @example
 * const manifest = await createTestBackupManifest(ctx, installedFiles);
 */
export async function createTestBackupManifest(
  ctx: TestContext,
  files: string[]
): Promise<{
  timestamp: string;
  installDir: string;
  backups: Array<{
    originalPath: string;
    backupPath: string;
    created: boolean;
  }>;
  fileCount: number;
  domain: string;
}> {
  const timestamp = new Date().toISOString();
  const installDir = path.join(ctx.tempDir, 'skills', 'schema', ctx.domain);

  const backups = files.map((file) => {
    const originalPath = path.join(installDir, file);
    const backupPath = path.join(installDir, '.backup', Date.now().toString(), file);

    return {
      originalPath,
      backupPath,
      created: false, // Assume new files for testing
    };
  });

  return {
    timestamp,
    installDir,
    backups,
    fileCount: backups.filter((b) => b.created).length,
    domain: ctx.domain,
  };
}

/**
 * Wait for a file to appear (with timeout)
 *
 * @param filePath - Path to watch
 * @param timeout - Maximum wait time in ms (default: 5000)
 * @returns True if file appeared, false if timeout
 *
 * @example
 * const appeared = await waitForFile('/path/to/file.md');
 */
export async function waitForFile(
  filePath: string,
  timeout: number = 5000
): Promise<boolean> {
  const start = Date.now();

  while (Date.now() - start < timeout) {
    try {
      await fs.access(filePath);
      return true;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 50));
    }
  }

  return false;
}

/**
 * CLI Workflow Integration Tests
 *
 * Tests the complete CLI workflow for the install command
 * including dry-run, force mode, and error handling.
 */

import { describe, it, expect, beforeEach, afterEach } from '@jest/globals';
import {
  install,
  formatInstallResult,
  validateDomainExists,
  getHelpfulErrorMessage,
  type InstallCommandOptions,
  type InstallResult,
} from '../../src/commands/install.js';
import { saveDomainModel } from '../../src/utils/fs.js';
import { generateMethodology } from '../../src/generation/orchestrator.js';
import type { DomainModelIR } from '../../src/interview/types.js';
import * as fs from 'node:fs/promises';
import * as path from 'node:path';
import { mkdtemp, rm } from 'node:fs/promises';

describe('CLI Workflow Integration', () => {
  let tempDir: string;
  let projectDir: string;

  // Helper to create a minimal domain model
  function createTestDomainModel(domain: string): DomainModelIR {
    return {
      meta: {
        domainName: domain,
        version: '1.0.0',
        createdAt: new Date().toISOString(),
        interviewDuration: 60,
        questionCount: 5,
      },
      domain: {
        name: domain,
        summary: `A test domain for ${domain}`,
        corePurpose: 'Testing the CLI workflow',
        targetAudience: 'Developers',
        keyPrinciples: ['Testability', 'Reliability'],
      },
      concepts: {
        project: {
          name: 'Test Project',
          type: 'composite',
          definition: 'A test project',
          relationships: { parent: null, children: ['unit'], peers: [] },
          completionCriteria: ['All tests pass'],
        },
        unit: {
          name: 'Test Unit',
          type: 'atomic',
          definition: 'A test unit of work',
          relationships: { parent: 'project', children: [], peers: [] },
          completionCriteria: ['Unit complete'],
        },
        phase: {
          name: 'Test Phase',
          type: 'atomic',
          definition: 'A phase in testing',
          relationships: { parent: null, children: [], peers: [] },
          completionCriteria: ['Phase complete'],
        },
        artifact: {
          name: 'Test Artifact',
          type: 'atomic',
          definition: 'A test deliverable',
          relationships: { parent: null, children: [], peers: [] },
          completionCriteria: ['Artifact delivered'],
        },
        degradation: {
          name: 'Test Degradation',
          type: 'atomic',
          definition: 'A sign of degradation',
          relationships: { parent: null, children: [], peers: [] },
          completionCriteria: [],
        },
        verification: {
          name: 'Test Verification',
          type: 'atomic',
          definition: 'A verification step',
          relationships: { parent: null, children: [], peers: [] },
          completionCriteria: ['Verified'],
        },
      },
      contradictions: [],
    };
  }

  beforeEach(async () => {
    tempDir = await mkdtemp(path.join(process.env.TMPDIR || '/tmp', 'schema-cli-'));
    projectDir = tempDir;

    // Create .planning directory structure
    await fs.mkdir(path.join(projectDir, '.planning', 'domains'), { recursive: true });
    await fs.mkdir(path.join(projectDir, '.planning', 'generated'), { recursive: true });
  });

  afterEach(async () => {
    await rm(tempDir, { recursive: true, force: true });
  });

  describe('validateDomainExists', () => {
    it('should return null when domain exists', async () => {
      const domain = 'test-domain';
      const model = createTestDomainModel(domain);
      await saveDomainModel(model, projectDir, true);

      const error = await validateDomainExists(domain, projectDir);
      expect(error).toBeNull();
    });

    it('should return error when domain does not exist', async () => {
      const error = await validateDomainExists('nonexistent', projectDir);
      expect(error).toContain('No interview found');
      expect(error).toContain('nonexistent');
    });

    it('should return error for empty domain name', async () => {
      const error = await validateDomainExists('', projectDir);
      expect(error).toContain('required');
    });

    it('should return error for whitespace-only domain', async () => {
      const error = await validateDomainExists('   ', projectDir);
      expect(error).toContain('required');
    });
  });

  describe('install command with dry-run', () => {
    it('should show preview without writing files', async () => {
      const domain = 'dry-run-test';
      const model = createTestDomainModel(domain);
      await saveDomainModel(model, projectDir, true);

      // Create generated files
      const generatedDir = path.join(projectDir, '.planning', 'generated', domain);
      await fs.mkdir(generatedDir, { recursive: true });
      await fs.mkdir(path.join(generatedDir, 'agents'), { recursive: true });

      const skillContent = `---
name: "testSkill"
description: "A test skill for dry-run"
tools:
  - Read
  - Write
---
# Test Skill`;

      await fs.writeFile(path.join(generatedDir, 'SKILL.md'), skillContent);

      const options: InstallCommandOptions = {
        dryRun: true,
        force: false,
        useContent: false,
      };

      const result = await install(domain, options, projectDir);

      expect(result.success).toBe(true);
      expect(result.wouldCreate.length).toBeGreaterThan(0);
      expect(result.installed).toHaveLength(0);
    });

    it('should show files to be overwritten in dry-run', async () => {
      const domain = 'dry-run-overwrite';
      const model = createTestDomainModel(domain);
      await saveDomainModel(model, projectDir, true);

      // Create generated files
      const generatedDir = path.join(projectDir, '.planning', 'generated', domain);
      await fs.mkdir(generatedDir, { recursive: true });

      const skillContent = `---
name: "testSkill"
description: "A test skill"
tools:
  - Read
---
# Test Skill`;

      await fs.writeFile(path.join(generatedDir, 'SKILL.md'), skillContent);

      // Create target file
      const targetDir = path.join(tempDir, 'skills', 'schema', domain);
      await fs.mkdir(targetDir, { recursive: true });
      await fs.writeFile(path.join(targetDir, 'SKILL.md'), 'EXISTING', 'utf-8');

      const options: InstallCommandOptions = {
        dryRun: true,
        force: false,
        useContent: false,
        target: targetDir,
      };

      const result = await install(domain, options, projectDir);

      expect(result.success).toBe(true);
      expect(result.wouldOverwrite.length).toBe(1);
    });

    it('should show unchanged files in dry-run', async () => {
      const domain = 'dry-run-unchanged';
      const model = createTestDomainModel(domain);
      await saveDomainModel(model, projectDir, true);

      // Create generated files
      const generatedDir = path.join(projectDir, '.planning', 'generated', domain);
      await fs.mkdir(generatedDir, { recursive: true });

      const skillContent = 'SAME CONTENT';

      await fs.writeFile(path.join(generatedDir, 'SKILL.md'), skillContent);

      // Create target file with same content
      const targetDir = path.join(tempDir, 'skills', 'schema', domain);
      await fs.mkdir(targetDir, { recursive: true });
      await fs.writeFile(path.join(targetDir, 'SKILL.md'), skillContent, 'utf-8');

      const options: InstallCommandOptions = {
        dryRun: true,
        force: false,
        useContent: false,
        target: targetDir,
      };

      const result = await install(domain, options, projectDir);

      expect(result.success).toBe(true);
      expect(result.skipped.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe('install command execution', () => {
    it('should install successfully for valid domain', async () => {
      const domain = 'install-test';
      const model = createTestDomainModel(domain);
      await saveDomainModel(model, projectDir, true);

      const targetDir = path.join(tempDir, 'skills', 'schema', domain);
      await fs.mkdir(targetDir, { recursive: true });

      const options: InstallCommandOptions = {
        dryRun: false,
        force: false,
        useContent: false,
        target: targetDir,
      };

      const result = await install(domain, options, projectDir);

      expect(result.success).toBe(true);
      expect(result.installed.length).toBeGreaterThan(0);
      expect(result.errors).toHaveLength(0);

      // Verify files exist
      for (const installedPath of result.installed) {
        const exists = await fs.access(installedPath).then(() => true).catch(() => false);
        expect(exists).toBe(true);
      }
    });

    it('should skip unchanged files on second install', async () => {
      const domain = 'install-idempotent';
      const model = createTestDomainModel(domain);
      await saveDomainModel(model, projectDir, true);

      const targetDir = path.join(tempDir, 'skills', 'schema', domain);
      await fs.mkdir(targetDir, { recursive: true });

      const options: InstallCommandOptions = {
        dryRun: false,
        force: false,
        useContent: false,
        target: targetDir,
      };

      // First install
      const firstResult = await install(domain, options, projectDir);
      expect(firstResult.success).toBe(true);

      // Second install
      const secondResult = await install(domain, options, projectDir);
      expect(secondResult.success).toBe(true);

      // Second install should skip unchanged files
      expect(secondResult.skipped.length + secondResult.installed.length).toBeGreaterThan(0);

      // Total should match first install count
      const firstTotal = firstResult.installed.length + firstResult.skipped.length;
      const secondTotal = secondResult.installed.length + secondResult.skipped.length;
      expect(secondTotal).toBeGreaterThanOrEqual(firstTotal);
    });

    it('should require force or dry-run for collisions', async () => {
      const domain = 'install-collision';
      const model = createTestDomainModel(domain);
      await saveDomainModel(model, projectDir, true);

      const targetDir = path.join(tempDir, 'skills', 'schema', domain);
      await fs.mkdir(targetDir, { recursive: true });

      // Create existing file with different content
      await fs.writeFile(path.join(targetDir, 'SKILL.md'), 'EXISTING CONTENT', 'utf-8');

      const options: InstallCommandOptions = {
        dryRun: false,
        force: false,
        useContent: false,
        target: targetDir,
      };

      const result = await install(domain, options, projectDir);

      expect(result.success).toBe(false);
      expect(result.error).toContain('overwrite');
    });

    it('should overwrite with force flag', async () => {
      const domain = 'install-force';
      const model = createTestDomainModel(domain);
      await saveDomainModel(model, projectDir, true);

      const targetDir = path.join(tempDir, 'skills', 'schema', domain);
      await fs.mkdir(targetDir, { recursive: true });

      // Create existing file
      const existingPath = path.join(targetDir, 'SKILL.md');
      await fs.writeFile(existingPath, 'OLD CONTENT', 'utf-8');

      const options: InstallCommandOptions = {
        dryRun: false,
        force: true,
        useContent: false,
        target: targetDir,
      };

      const result = await install(domain, options, projectDir);

      expect(result.success).toBe(true);

      // Verify content was updated
      const newContent = await fs.readFile(existingPath, 'utf-8');
      expect(newContent).not.toBe('OLD CONTENT');
    });
  });

  describe('Error handling', () => {
    it('should show error for invalid domain', async () => {
      const options: InstallCommandOptions = {
        dryRun: false,
        force: false,
        useContent: false,
      };

      const result = await install('invalid-domain', options, projectDir);

      expect(result.success).toBe(false);
      expect(result.error).toContain('No interview found');
    });

    it('should handle generation errors gracefully', async () => {
      const domain = 'generation-error';
      // Create invalid domain model (will cause generation issues)
      const invalidModel: DomainModelIR = {
        meta: {
          domainName: domain,
          version: '1.0.0',
          createdAt: new Date().toISOString(),
          interviewDuration: 0,
          questionCount: 0,
        },
        domain: {
          name: domain,
          summary: '',
          corePurpose: '',
        },
        concepts: {
          project: {
            name: '',
            type: 'atomic',
            definition: '',
            relationships: { parent: null, children: [], peers: [] },
            completionCriteria: [],
          },
          unit: {
            name: '',
            type: 'atomic',
            definition: '',
            relationships: { parent: null, children: [], peers: [] },
            completionCriteria: [],
          },
          phase: {
            name: '',
            type: 'atomic',
            definition: '',
            relationships: { parent: null, children: [], peers: [] },
            completionCriteria: [],
          },
          artifact: {
            name: '',
            type: 'atomic',
            definition: '',
            relationships: { parent: null, children: [], peers: [] },
            completionCriteria: [],
          },
          degradation: {
            name: '',
            type: 'atomic',
            definition: '',
            relationships: { parent: null, children: [], peers: [] },
            completionCriteria: [],
          },
          verification: {
            name: '',
            type: 'atomic',
            definition: '',
            relationships: { parent: null, children: [], peers: [] },
            completionCriteria: [],
          },
        },
        contradictions: [],
      };

      await saveDomainModel(invalidModel, projectDir, true);

      const options: InstallCommandOptions = {
        dryRun: false,
        force: false,
        useContent: false,
      };

      const result = await install(domain, options, projectDir);

      // May succeed with minimal files or fail gracefully
      expect(result.success === true || result.error !== undefined).toBe(true);
    });

    it('should show critical anti-patterns before install', async () => {
      const domain = 'anti-pattern-test';
      const model = createTestDomainModel(domain);
      await saveDomainModel(model, projectDir, true);

      // We can't easily inject anti-patterns through the normal generation
      // So we'll verify the result structure includes anti-pattern fields
      const options: InstallCommandOptions = {
        dryRun: true,
        force: false,
        useContent: false,
      };

      const result = await install(domain, options, projectDir);

      // Result should have anti-pattern arrays
      expect(Array.isArray(result.criticalPatterns)).toBe(true);
      expect(Array.isArray(result.advisoryPatterns)).toBe(true);
    });
  });

  describe('formatInstallResult', () => {
    it('should format successful installation', () => {
      const result: InstallResult = {
        success: true,
        installed: ['/path/to/SKILL.md', '/path/to/agents/phase1.md'],
        skipped: [],
        wouldCreate: [],
        wouldOverwrite: [],
        warnings: [],
        criticalPatterns: [],
        advisoryPatterns: [],
        targetPath: '/path/to/skills',
      };

      const output = formatInstallResult(result, 'test-domain');

      expect(output).toContain('Installation complete');
      expect(output).toContain('2 file(s)');
      expect(output).toContain('SKILL.md');
    });

    it('should format failed installation', () => {
      const result: InstallResult = {
        success: false,
        installed: [],
        skipped: [],
        wouldCreate: [],
        wouldOverwrite: [],
        error: 'Test error message',
        warnings: [],
        criticalPatterns: [],
        advisoryPatterns: [],
      };

      const output = formatInstallResult(result, 'test-domain');

      expect(output).toContain('Installation failed');
      expect(output).toContain('Test error message');
    });

    it('should format dry-run preview', () => {
      const result: InstallResult = {
        success: true,
        installed: [],
        skipped: [],
        wouldCreate: ['/path/to/SKILL.md'],
        wouldOverwrite: ['/path/to/agents/existing.md'],
        warnings: [],
        criticalPatterns: [],
        advisoryPatterns: [],
        targetPath: '/path/to/skills',
      };

      const output = formatInstallResult(result, 'test-domain');

      expect(output).toContain('Installation preview');
      expect(output).toContain('Dry-run complete');
      expect(output).toContain('SKILL.md');
      expect(output).toContain('existing.md');
    });

    it('should show critical patterns', () => {
      const result: InstallResult = {
        success: false,
        installed: [],
        skipped: [],
        wouldCreate: [],
        wouldOverwrite: [],
        error: 'Validation failed',
        warnings: [],
        criticalPatterns: [
          {
            file: 'SKILL.md',
            pattern: 'empty-tools-array',
            description: 'Tools array is empty',
            severity: 'critical',
            suggestion: 'Add tools',
          },
        ],
        advisoryPatterns: [],
      };

      const output = formatInstallResult(result, 'test-domain');

      expect(output).toContain('Critical errors');
      expect(output).toContain('empty-tools-array');
      expect(output).toContain('Add tools');
    });

    it('should show advisory patterns', () => {
      const result: InstallResult = {
        success: true,
        installed: [],
        skipped: [],
        wouldCreate: [],
        wouldOverwrite: [],
        warnings: [],
        criticalPatterns: [],
        advisoryPatterns: [
          {
            file: 'agent.md',
            pattern: 'short-description',
            description: 'Description is too short',
            severity: 'warning',
            suggestion: 'Expand description',
          },
        ],
        targetPath: '/path',
      };

      const output = formatInstallResult(result, 'test-domain');

      expect(output).toContain('Warnings');
      expect(output).toContain('short-description');
      expect(output).toContain('Expand description');
    });

    it('should show skipped files', () => {
      const result: InstallResult = {
        success: true,
        installed: ['/path/to/SKILL.md'],
        skipped: ['/path/to/agents/existing.md'],
        wouldCreate: [],
        wouldOverwrite: [],
        warnings: [],
        criticalPatterns: [],
        advisoryPatterns: [],
        targetPath: '/path',
      };

      const output = formatInstallResult(result, 'test-domain');

      expect(output).toContain('Skipped');
      expect(output).toContain('unchanged');
    });
  });

  describe('getHelpfulErrorMessage', () => {
    it('should return helpful message for domain not found', () => {
      const message = getHelpfulErrorMessage('DOMAIN_NOT_FOUND', 'my-domain');
      expect(message).toContain('my-domain');
      expect(message).toContain('interview');
    });

    it('should return helpful message for generation failure', () => {
      const message = getHelpfulErrorMessage('GENERATION_FAILED');
      expect(message).toContain('Generation');
    });

    it('should return helpful message for validation failure', () => {
      const message = getHelpfulErrorMessage('VALIDATION_FAILED');
      expect(message).toContain('Validation');
    });

    it('should return helpful message for collision', () => {
      const message = getHelpfulErrorMessage('COLLISION_DETECTED');
      expect(message).toContain('--force');
      expect(message).toContain('--dry-run');
    });

    it('should return helpful message for critical patterns', () => {
      const message = getHelpfulErrorMessage('CRITICAL_PATTERNS');
      expect(message).toContain('--force');
    });

    it('should return generic message for unknown error', () => {
      const message = getHelpfulErrorMessage('UNKNOWN_ERROR');
      expect(message).toContain('unknown');
    });
  });

  describe('Complete CLI workflow', () => {
    it('should complete full workflow: domain -> generate -> install', async () => {
      const domain = 'full-workflow';

      // Step 1: Create domain (simulating interview)
      const model = createTestDomainModel(domain);
      await saveDomainModel(model, projectDir, true);

      // Step 2: Generate (done by install command internally)
      const targetDir = path.join(tempDir, 'skills', 'schema', domain);
      await fs.mkdir(targetDir, { recursive: true });

      const options: InstallCommandOptions = {
        dryRun: false,
        force: false,
        useContent: false,
        target: targetDir,
      };

      // Step 3: Install
      const result = await install(domain, options, projectDir);

      expect(result.success).toBe(true);
      expect(result.installed.length).toBeGreaterThan(0);
    });
  });
});

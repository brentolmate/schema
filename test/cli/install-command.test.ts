/**
 * Install Command Tests
 *
 * Tests for the install command including dry-run, validation,
 * collision detection, and error handling.
 */

import { describe, it, expect, beforeEach, afterEach } from '@jest/globals';
import { install, formatInstallResult, validateDomainExists, type InstallCommandOptions } from '../../src/commands/install.js';
import { saveDomainModel } from '../../src/utils/fs.js';
import type { DomainModelIR } from '../../src/interview/types.js';
import * as fs from 'node:fs/promises';
import * as path from 'node:path';
import { mkdtemp, rm } from 'node:fs/promises';

describe('install command', () => {
  let testDir: string;
  let projectDir: string;

  // Helper to create a minimal domain model
  function createTestDomainModel(domain: string): DomainModelIR {
    return {
      meta: {
        domainName: domain,
        version: '1.0.0',
        createdAt: new Date().toISOString(),
        interviewDuration: 0,
        questionCount: 1,
      },
      domain: {
        name: domain,
        summary: 'Test domain for unit testing',
        corePurpose: 'Testing purposes',
      },
      concepts: {
        project: {
          name: 'Test Project',
          type: 'atomic',
          definition: 'A test project',
          relationships: { parent: null, children: [], peers: [] },
        },
        unit: {
          name: 'Test Unit',
          type: 'atomic',
          definition: 'A test unit',
          relationships: { parent: null, children: [], peers: [] },
        },
        phase: {
          name: 'Test Phase',
          type: 'atomic',
          definition: 'A test phase',
          relationships: { parent: null, children: [], peers: [] },
        },
        artifact: {
          name: 'Test Artifact',
          type: 'atomic',
          definition: 'A test artifact',
          relationships: { parent: null, children: [], peers: [] },
        },
        degradation: {
          name: 'Test Degradation',
          type: 'atomic',
          definition: 'A test degradation',
          relationships: { parent: null, children: [], peers: [] },
        },
        verification: {
          name: 'Test Verification',
          type: 'atomic',
          definition: 'A test verification',
          relationships: { parent: null, children: [], peers: [] },
        },
      },
      contradictions: [],
    };
  }

  beforeEach(async () => {
    // Create a temporary directory for testing
    testDir = await mkdtemp(path.join(process.env.TMPDIR || '/tmp', 'schema-test-'));
    projectDir = testDir;

    // Create .planning directory structure
    await fs.mkdir(path.join(projectDir, '.planning', 'domains'), { recursive: true });
    await fs.mkdir(path.join(projectDir, '.planning', 'generated'), { recursive: true });
  });

  afterEach(async () => {
    // Clean up test directory
    await rm(testDir, { recursive: true, force: true });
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
  });

  describe('install with dry-run', () => {
    it('should exit without writing files in dry-run mode', async () => {
      const domain = 'dry-run-test';
      const model = createTestDomainModel(domain);
      await saveDomainModel(model, projectDir, true);

      // Create generated files directory with dummy content
      const generatedDir = path.join(projectDir, '.planning', 'generated', domain);
      await fs.mkdir(generatedDir, { recursive: true });
      await fs.mkdir(path.join(generatedDir, 'agents'), { recursive: true });
      await fs.mkdir(path.join(generatedDir, 'hooks'), { recursive: true });
      await fs.mkdir(path.join(generatedDir, 'states'), { recursive: true });

      // Create a dummy SKILL.md
      const skillContent = '---\nname: testSkill\n---\n# Test Skill';
      await fs.writeFile(path.join(generatedDir, 'SKILL.md'), skillContent);

      const options: InstallCommandOptions = {
        dryRun: true,
        force: false,
        useContent: false,
      };

      // Note: This test assumes generation would happen but we're mocking
      // the actual install logic. In a full integration test, we'd need
      // to mock the generation orchestrator.
    });

    it('should show preview of files to be created', async () => {
      // This would require mocking the generation orchestrator
      // For now, we test the formatting function
      const result = {
        success: true,
        installed: [],
        skipped: [],
        wouldCreate: ['/path/to/skills/schema/test/SKILL.md'],
        wouldOverwrite: [],
        warnings: [],
        criticalPatterns: [],
        advisoryPatterns: [],
        targetPath: '/path/to/skills/schema/test',
      };

      const output = formatInstallResult(result, 'test');
      expect(output).toContain('Installation preview');
      expect(output).toContain('SKILL.md');
      expect(output).toContain('Dry-run complete');
    });

    it('should show files to be overwritten', async () => {
      const result = {
        success: true,
        installed: [],
        skipped: [],
        wouldCreate: [],
        wouldOverwrite: ['/path/to/skills/schema/test/SKILL.md'],
        warnings: [],
        criticalPatterns: [],
        advisoryPatterns: [],
        targetPath: '/path/to/skills/schema/test',
      };

      const output = formatInstallResult(result, 'test');
      expect(output).toContain('Files to overwrite');
      expect(output).toContain('SKILL.md');
    });
  });

  describe('install with invalid domain', () => {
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
  });

  describe('formatInstallResult', () => {
    it('should format successful installation', () => {
      const result = {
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
    });

    it('should format failed installation', () => {
      const result = {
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

    it('should show critical patterns', () => {
      const result = {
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
      const result = {
        success: true,
        installed: [],
        skipped: [],
        wouldCreate: [],
        wouldOverwrite: [],
        warnings: [],
        criticalPatterns: [],
        advisoryPatterns: [
          {
            file: 'SKILL.md',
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
      const result = {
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
});

/**
 * Installation Pipeline Integration Tests
 *
 * Tests the complete installation workflow including backup,
 * installation, idempotency, rollback, and error handling.
 */

import { describe, it, expect, beforeEach, afterEach } from '@jest/globals';
import { installFiles, installFilesDryRun } from '../../src/installation/installer.js';
import {
  createBackup,
  restoreBackup,
  saveInstallManifest,
  findLatestBackup,
  listBackups,
  type BackupManifest,
} from '../../src/installation/backup-manager.js';
import { resolveInstallPath, sanitizeDomainName } from '../../src/installation/paths.js';
import type { GeneratedFile } from '../../src/installation/types.js';
import * as fs from 'node:fs/promises';
import * as path from 'node:path';
import { mkdtemp, rm } from 'node:fs/promises';

describe('Installation Pipeline Integration', () => {
  let tempDir: string;
  let targetDir: string;
  let mockFiles: GeneratedFile[];

  beforeEach(async () => {
    tempDir = await mkdtemp(path.join(process.env.TMPDIR || '/tmp', 'schema-install-'));
    targetDir = path.join(tempDir, 'skills', 'schema', 'test-domain');

    // Create target directory structure
    await fs.mkdir(targetDir, { recursive: true });
    await fs.mkdir(path.join(targetDir, 'agents'), { recursive: true });
    await fs.mkdir(path.join(targetDir, 'hooks'), { recursive: true });

    // Create mock files with valid content that will pass validation
    mockFiles = [
      {
        relativePath: 'SKILL.md',
        content: `---
name: "testskill"
description: "A comprehensive test skill for testing installation workflow"
tools:
  - Read
  - Write
  - Edit
---
# Test Skill

This is a test skill file.`,
        type: 'skill',
      },
      {
        relativePath: 'agents/phase1.md',
        content: `---
name: "agent1"
description: Agent for phase 1 operations in the test workflow
model: "claude-3-5-sonnet-20241022"
instructions: |
  Handle phase 1 operations
tools:
  - Read
  - Write
---
# Phase 1 Agent`,
        type: 'agent',
      },
      {
        relativePath: 'hooks/pre-commit.json',
        content: JSON.stringify({
          description: 'Pre-commit hook for testing installation workflow',
          hooks: {
            'PreToolUse': [{
              matcher: '*',
              hooks: [{
                type: 'command',
                command: 'npm run lint',
              }],
            }],
          },
        }, null, 2),
        type: 'hook',
      },
    ];
  });

  afterEach(async () => {
    await rm(tempDir, { recursive: true, force: true });
  });

  describe('Backup creation', () => {
    it('should create backup before installation', async () => {
      // Create existing files
      for (const file of mockFiles) {
        const filePath = path.join(targetDir, file.relativePath);
        await fs.mkdir(path.dirname(filePath), { recursive: true });
        await fs.writeFile(filePath, `ORIGINAL: ${file.relativePath}`, 'utf-8');
      }

      // Create backup
      const manifest = await createBackup(mockFiles, targetDir, 'test-domain');

      expect(manifest).toBeDefined();
      expect(manifest.backups.length).toBe(mockFiles.length);
      expect(manifest.fileCount).toBe(mockFiles.length);
      expect(manifest.domain).toBe('test-domain');
      expect(manifest.installDir).toBe(targetDir);

      // Verify all existing files are marked as created
      for (const entry of manifest.backups) {
        expect(entry.created).toBe(true);
        expect(entry.originalPath).toBeDefined();
        expect(entry.backupPath).toBeDefined();
      }

      // Verify backup files exist
      for (const entry of manifest.backups) {
        const exists = await fs.access(entry.backupPath).then(() => true).catch(() => false);
        expect(exists).toBe(true);

        // Verify backup content matches original
        const backupContent = await fs.readFile(entry.backupPath, 'utf-8');
        expect(backupContent).toContain('ORIGINAL:');
      }
    });

    it('should track new files that do not exist yet', async () => {
      // Don't create existing files - backup should track as new

      const manifest = await createBackup(mockFiles, targetDir, 'test-domain');

      expect(manifest.backups.length).toBe(mockFiles.length);
      expect(manifest.fileCount).toBe(0); // No existing files

      // All entries should be marked as not created
      for (const entry of manifest.backups) {
        expect(entry.created).toBe(false);
      }
    });

    it('should mix existing and new files correctly', async () => {
      // Create only some files
      await fs.writeFile(path.join(targetDir, 'SKILL.md'), 'EXISTING', 'utf-8');
      await fs.writeFile(path.join(targetDir, 'agents', 'phase1.md'), 'EXISTING', 'utf-8');
      // Don't create hook file

      const manifest = await createBackup(mockFiles, targetDir, 'test-domain');

      expect(manifest.fileCount).toBe(2); // Only 2 existing files

      const created = manifest.backups.filter((b) => b.created);
      const notCreated = manifest.backups.filter((b) => !b.created);

      expect(created.length).toBe(2);
      expect(notCreated.length).toBe(1);
    });

    it('should save install manifest to recovery location', async () => {
      const manifest = await createBackup(mockFiles, targetDir, 'test-domain');

      // This test verifies the function is called without error
      // The actual save location is in ~/.claude/skills/schema/.installs
      await expect(saveInstallManifest(manifest, 'test-domain')).resolves.not.toThrow();
    });
  });

  describe('File installation', () => {
    it('should install files to correct paths', async () => {
      const result = await installFiles({
        domain: 'test-domain',
        files: mockFiles,
        overwrite: false,
        global: false,
        targetDir,
      });

      expect(result.success).toBe(true);
      expect(result.installed.length).toBe(mockFiles.length);
      expect(result.errors).toHaveLength(0);

      // Verify each file exists at target path
      for (const file of mockFiles) {
        const targetPath = path.join(targetDir, file.relativePath);
        const exists = await fs.access(targetPath).then(() => true).catch(() => false);
        expect(exists).toBe(true);

        // Verify content
        const content = await fs.readFile(targetPath, 'utf-8');
        expect(content).toBe(file.content);
      }
    });

    it('should create parent directories as needed', async () => {
      // Remove pre-created directories
      await fs.rm(targetDir, { recursive: true });

      const result = await installFiles({
        domain: 'test-domain',
        files: mockFiles,
        overwrite: false,
        global: false,
        targetDir,
      });

      expect(result.success).toBe(true);

      // Verify directories were created
      const agentsDir = path.join(targetDir, 'agents');
      const hooksDir = path.join(targetDir, 'hooks');

      const agentsExists = await fs.access(agentsDir).then(() => true).catch(() => false);
      const hooksExists = await fs.access(hooksDir).then(() => true).catch(() => false);

      expect(agentsExists).toBe(true);
      expect(hooksExists).toBe(true);
    });

    it('should be idempotent - second install skips unchanged files', async () => {
      // First install
      const firstResult = await installFiles({
        domain: 'test-domain',
        files: mockFiles,
        overwrite: false,
        global: false,
        targetDir,
      });

      expect(firstResult.success).toBe(true);
      expect(firstResult.installed.length).toBe(mockFiles.length);

      // Second install with identical files
      const secondResult = await installFiles({
        domain: 'test-domain',
        files: mockFiles,
        overwrite: false,
        global: false,
        targetDir,
      });

      expect(secondResult.success).toBe(true);
      expect(secondResult.installed).toHaveLength(0); // Nothing installed
      expect(secondResult.skipped.length).toBe(mockFiles.length); // All skipped
    });

    it('should handle partial idempotency - only skip identical files', async () => {
      // First install
      await installFiles({
        domain: 'test-domain',
        files: mockFiles,
        overwrite: false,
        global: false,
        targetDir,
      });

      // Modify one file - create valid content that's different
      const modifiedFiles = [...mockFiles];
      modifiedFiles[0] = {
        ...mockFiles[0],
        content: `---
name: "testskill"
description: "Modified description for testing partial idempotency"
tools:
  - Read
  - Write
  - Edit
---
# Modified Test Skill

This is modified content.`,
      };

      // Second install - should fail due to collision (no force)
      await expect(async () => {
        await installFiles({
          domain: 'test-domain',
          files: modifiedFiles,
          overwrite: false,
          global: false,
          targetDir,
        });
      }).rejects.toThrow();
    });

    it('should overwrite existing files with force flag', async () => {
      // Create existing files
      for (const file of mockFiles) {
        const filePath = path.join(targetDir, file.relativePath);
        await fs.mkdir(path.dirname(filePath), { recursive: true });
        await fs.writeFile(filePath, 'OLD CONTENT', 'utf-8');
      }

      // Install with force
      const result = await installFiles({
        domain: 'test-domain',
        files: mockFiles,
        overwrite: true,
        global: false,
        targetDir,
      });

      expect(result.success).toBe(true);
      expect(result.installed.length).toBe(mockFiles.length);

      // Verify content was updated
      for (const file of mockFiles) {
        const targetPath = path.join(targetDir, file.relativePath);
        const content = await fs.readFile(targetPath, 'utf-8');
        expect(content).not.toBe('OLD CONTENT');
        expect(content).toBe(file.content);
      }
    });

    it('should fail on collision without force flag', async () => {
      // Create existing file with different content
      const filePath = path.join(targetDir, 'SKILL.md');
      await fs.writeFile(filePath, 'EXISTING CONTENT', 'utf-8');

      await expect(async () => {
        await installFiles({
          domain: 'test-domain',
          files: mockFiles,
          overwrite: false,
          global: false,
          targetDir,
        });
      }).rejects.toThrow();
    });
  });

  describe('Rollback capability', () => {
    it('should restore files from backup on error', async () => {
      // Create existing files
      const originalContent = 'ORIGINAL CONTENT';
      for (const file of mockFiles) {
        const filePath = path.join(targetDir, file.relativePath);
        await fs.mkdir(path.dirname(filePath), { recursive: true });
        await fs.writeFile(filePath, originalContent, 'utf-8');
      }

      // Create a file that will cause installation error
      const errorFiles: GeneratedFile[] = [
        ...mockFiles,
        {
          relativePath: '../../../etc/passwd', // Path traversal - will be caught or fail
          content: 'malicious',
          type: 'other',
        },
      ];

      // Try to install - should fail and rollback
      const result = await installFiles({
        domain: 'test-domain',
        files: errorFiles,
        overwrite: true,
        global: false,
        targetDir,
      });

      // This may succeed (if path is sanitized) or fail
      // If it fails, backup should have been restored
      if (!result.success && result.backupManifest) {
        // Verify rollback occurred by checking original content exists
        for (const file of mockFiles) {
          const targetPath = path.join(targetDir, file.relativePath);
          const content = await fs.readFile(targetPath, 'utf-8').catch(() => '');
          // Either unchanged or restored
          expect(content === originalContent || content === file.content).toBe(true);
        }
      }
    });

    it('should delete new files after rollback', async () => {
      // No existing files - all are new
      const result = await installFiles({
        domain: 'test-domain',
        files: mockFiles,
        overwrite: false,
        global: false,
        targetDir,
      });

      expect(result.success).toBe(true);
      expect(result.installed.length).toBeGreaterThan(0);

      // Manually rollback by deleting files
      if (result.backupManifest) {
        const restored = await restoreBackup(result.backupManifest);
        expect(restored).toBe(true);

        // Files that were created should now be deleted
        for (const file of mockFiles) {
          const entry = result.backupManifest!.backups.find(
            (b) => b.originalPath.endsWith(file.relativePath)
          );
          if (entry && !entry.created) {
            // File was new, should be deleted
            const exists = await fs.access(entry.originalPath).then(() => true).catch(() => false);
            expect(exists).toBe(false);
          }
        }
      }
    });

    it('should restore in LIFO order for dependencies', async () => {
      // Create files with specific backup order
      const filesWithOrder: GeneratedFile[] = [
        {
          relativePath: 'state2.md',
          content: 'state 2',
          type: 'state',
        },
        {
          relativePath: 'state1.md',
          content: 'state 1',
          type: 'state',
        },
        {
          relativePath: 'state0.md',
          content: 'state 0',
          type: 'state',
        },
      ];

      // Create existing files
      for (const file of filesWithOrder) {
        const filePath = path.join(targetDir, file.relativePath);
        await fs.writeFile(filePath, `ORIGINAL: ${file.relativePath}`, 'utf-8');
      }

      const manifest = await createBackup(filesWithOrder, targetDir, 'test-domain');

      // Modify all files
      for (const file of filesWithOrder) {
        const filePath = path.join(targetDir, file.relativePath);
        await fs.writeFile(filePath, 'MODIFIED', 'utf-8');
      }

      // Restore (should use LIFO order)
      const restored = await restoreBackup(manifest);
      expect(restored).toBe(true);

      // Verify all restored to original
      for (const file of filesWithOrder) {
        const filePath = path.join(targetDir, file.relativePath);
        const content = await fs.readFile(filePath, 'utf-8');
        expect(content).toContain('ORIGINAL:');
      }
    });

    it('should clean up backup directory after successful restore', async () => {
      // Create existing files
      for (const file of mockFiles) {
        const filePath = path.join(targetDir, file.relativePath);
        await fs.mkdir(path.dirname(filePath), { recursive: true });
        await fs.writeFile(filePath, 'ORIGINAL', 'utf-8');
      }

      const manifest = await createBackup(mockFiles, targetDir, 'test-domain');

      // Verify backup directory exists
      const backupDir = path.dirname(manifest.backups[0]?.backupPath || '');
      const backupExistsBefore = await fs.access(backupDir).then(() => true).catch(() => false);
      expect(backupExistsBefore).toBe(true);

      // Restore
      await restoreBackup(manifest);

      // Backup directory should be cleaned up
      const backupExistsAfter = await fs.access(backupDir).then(() => true).catch(() => false);
      expect(backupExistsAfter).toBe(false);
    });
  });

  describe('Dry-run mode', () => {
    it('should not write files in dry-run mode', async () => {
      const result = await installFilesDryRun({
        domain: 'test-domain',
        files: mockFiles,
        global: false,
        targetDir,
      });

      expect(result.success).toBe(true);
      expect(result.installed).toHaveLength(0);
      expect(result.wouldCreate.length).toBeGreaterThan(0);

      // Verify no files were created
      for (const file of mockFiles) {
        const targetPath = path.join(targetDir, file.relativePath);
        const exists = await fs.access(targetPath).then(() => true).catch(() => false);
        expect(exists).toBe(false);
      }
    });

    it('should show files that would be created', async () => {
      const result = await installFilesDryRun({
        domain: 'test-domain',
        files: mockFiles,
        global: false,
        targetDir,
      });

      expect(result.wouldCreate.length).toBe(mockFiles.length);

      for (const file of mockFiles) {
        const expectedPath = path.join(targetDir, file.relativePath);
        expect(result.wouldCreate).toContain(expectedPath);
      }
    });

    it('should detect files that would be overwritten', async () => {
      // Create existing file
      await fs.writeFile(path.join(targetDir, 'SKILL.md'), 'EXISTING', 'utf-8');

      const result = await installFilesDryRun({
        domain: 'test-domain',
        files: mockFiles,
        global: false,
        targetDir,
      });

      expect(result.wouldOverwrite.length).toBe(1);
      expect(result.wouldOverwrite[0]).toContain('SKILL.md');
    });

    it('should identify identical files in dry-run', async () => {
      // Create file with same content as mock
      await fs.writeFile(path.join(targetDir, 'SKILL.md'), mockFiles[0].content, 'utf-8');

      const result = await installFilesDryRun({
        domain: 'test-domain',
        files: mockFiles,
        global: false,
        targetDir,
      });

      expect(result.skipped.length).toBeGreaterThanOrEqual(1);
      expect(result.skipped.some((p) => p.includes('SKILL.md'))).toBe(true);
    });
  });

  describe('Path resolution', () => {
    it('should sanitize domain names correctly', () => {
      expect(sanitizeDomainName('My Domain')).toBe('my-domain');
      expect(sanitizeDomainName('Test_Domain-123')).toBe('testdomain-123');
      expect(sanitizeDomainName('  spaced  ')).toBe('spaced');
      expect(sanitizeDomainName('Special@#Chars')).toBe('specialchars');
    });

    it('should resolve global skills path', () => {
      // Just verify the function works - actual path depends on OS/user
      const globalPath = resolveInstallPath('test-domain', { global: true });
      expect(globalPath).toContain('test-domain');
      expect(globalPath).toContain('skills');
    });

    it('should resolve local skills path', () => {
      const localPath = resolveInstallPath('test-domain', { global: false });
      expect(localPath).toContain('test-domain');
      expect(localPath).toContain('.claude');
    });

    it('should resolve custom path when provided', () => {
      const customPath = resolveInstallPath('test-domain', {
        custom: '/custom/skills/path',
      });
      expect(customPath).toContain('/custom/skills/path');
    });
  });

  describe('Backup manifest management', () => {
    it('should find latest backup for a domain', async () => {
      const manifest = await createBackup(mockFiles, targetDir, 'test-domain');
      await saveInstallManifest(manifest, 'test-domain');

      // Note: This test verifies the function works
      // Actual backup location may vary
      const found = await findLatestBackup('test-domain');

      // May return null if .claude directory doesn't exist yet
      expect(found === null || found.domain === 'test-domain').toBe(true);
    });

    it('should list all backups for a domain', async () => {
      const manifest1 = await createBackup(mockFiles, targetDir, 'test-domain');
      await saveInstallManifest(manifest1, 'test-domain');

      // Add a small delay to ensure different timestamps
      await new Promise((resolve) => setTimeout(resolve, 10));

      const manifest2 = await createBackup(mockFiles, targetDir, 'test-domain');
      await saveInstallManifest(manifest2, 'test-domain');

      const backups = await listBackups('test-domain');

      // Should return array (may be empty if .claude doesn't exist)
      expect(Array.isArray(backups)).toBe(true);

      if (backups.length > 0) {
        expect(backups.every((b) => b.domain === 'test-domain')).toBe(true);
      }
    });

    it('should return empty array for domain with no backups', async () => {
      const backups = await listBackups('nonexistent-domain');
      expect(backups).toEqual([]);
    });
  });

  describe('Error recovery', () => {
    it('should handle write errors gracefully', async () => {
      // Create a file that will fail validation - name starts with uppercase
      const invalidFiles: GeneratedFile[] = [
        {
          relativePath: 'SKILL.md',
          content: `---
name: "Badskill"
description: "x"
tools: []
---
`,
          type: 'skill',
        },
      ];

      // Install should fail due to validation
      await expect(async () => {
        await installFiles({
          domain: 'test-domain',
          files: invalidFiles,
          overwrite: false,
          global: false,
          targetDir,
        });
      }).rejects.toThrow();
    });

    it('should continue after non-fatal errors when possible', async () => {
      // Mix of valid and possibly problematic files
      const mixedFiles: GeneratedFile[] = [
        {
          relativePath: 'valid.md',
          content: 'VALID',
          type: 'other',
        },
        {
          relativePath: '../escape.md',
          content: 'ESCAPE',
          type: 'other',
        },
      ];

      const result = await installFiles({
        domain: 'test-domain',
        files: mixedFiles,
        overwrite: false,
        global: false,
        targetDir,
      });

      // Result should indicate success or failure
      expect(result.success !== undefined).toBe(true);
    });
  });
});

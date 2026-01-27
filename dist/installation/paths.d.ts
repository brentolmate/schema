/**
 * Path Resolution Module
 *
 * Provides flexible path resolution for Claude Code skills directory.
 * Supports global, local, and custom installation targets.
 */
/**
 * Options for path resolution
 */
export interface PathResolutionOptions {
    /** Install to global skills directory (default: true) */
    global?: boolean;
    /** Custom path override for installation */
    custom?: string;
}
/**
 * Sanitize a domain name for safe filesystem usage
 *
 * Converts domain names to lowercase, trims whitespace,
 * replaces spaces with hyphens, and removes non-alphanumeric
 * characters (except hyphens).
 *
 * @param domain - The domain name to sanitize
 * @returns Sanitized domain name safe for filesystem paths
 *
 * @example
 * sanitizeDomainName('My Domain') // 'my-domain'
 * sanitizeDomainName('Test_Domain-123') // 'test_domain-123'
 */
export declare function sanitizeDomainName(domain: string): string;
/**
 * Resolve the base skills directory
 *
 * Returns the appropriate base directory for skills installation:
 * - Custom path if provided
 * - Local .claude/skills if global is false
 * - ~/.claude/skills by default (global)
 *
 * @param options - Path resolution options
 * @returns Absolute path to skills directory
 *
 * @example
 * resolveSkillsDir() // '/home/user/.claude/skills'
 * resolveSkillsDir({ global: false }) // '/cwd/.claude/skills'
 * resolveSkillsDir({ custom: '/custom/path' }) // '/custom/path'
 */
export declare function resolveSkillsDir(options?: PathResolutionOptions): string;
/**
 * Resolve the installation path for a specific domain
 *
 * Constructs the full path where a domain's methodology files
 * should be installed.
 *
 * @param domain - The domain name
 * @param options - Path resolution options
 * @returns Absolute path to domain installation directory
 *
 * @example
 * resolveInstallPath('my-domain') // '/home/user/.claude/skills/schema/my-domain'
 * resolveInstallPath('My Domain', { global: false }) // '/cwd/.claude/skills/schema/my-domain'
 */
export declare function resolveInstallPath(domain: string, options?: PathResolutionOptions): string;
/**
 * Resolve the backup path for a specific domain
 *
 * Constructs the path where backups should be stored.
 * Backups are timestamped to allow multiple backup versions.
 *
 * @param domain - The domain name
 * @param timestamp - Optional timestamp for backup (defaults to now)
 * @returns Absolute path to backup directory
 *
 * @example
 * resolveBackupPath('my-domain') // '/home/user/.claude/skills/schema/.backup/my-domain/1234567890'
 */
export declare function resolveBackupPath(domain: string, timestamp?: number): string;
/**
 * Validate that a path does not escape the skills directory
 *
 * Security check to ensure paths don't use .. to escape
 * the intended installation directory.
 *
 * @param targetPath - The path to validate
 * @param basePath - The base path that should contain the target
 * @returns True if path is safe, false otherwise
 *
 * @example
 * isPathSafe('/home/user/.claude/skills/schema/domain', '/home/user/.claude/skills') // true
 * isPathSafe('/home/user/.claude/skills/../../etc', '/home/user/.claude/skills') // false
 */
export declare function isPathSafe(targetPath: string, basePath: string): boolean;
//# sourceMappingURL=paths.d.ts.map
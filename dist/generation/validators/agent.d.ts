/**
 * Agent Frontmatter Validator
 *
 * Validates SUBAGENT.md YAML frontmatter for Claude Code schema compliance.
 * Parses with gray-matter and checks required fields for agent definitions.
 */
import type { ValidationError } from './index.js';
/**
 * Validates SUBAGENT.md frontmatter for schema compliance
 *
 * Required fields:
 * - name (string): Agent identifier
 * - description (string): Human-readable agent description
 * - tools (array): Array of Claude Code tool names
 * - model (string): Model identifier or 'inherit'
 *
 * Optional fields:
 * - instructions (string): Additional agent instructions
 *
 * @param rendered - The rendered SUBAGENT.md content
 * @returns Array of validation errors (empty if valid)
 *
 * @example
 * const errors = validateAgentFrontmatter(renderedContent);
 * if (errors.length > 0) {
 *   console.error('Validation failed:', errors);
 * }
 */
export declare function validateAgentFrontmatter(rendered: string): ValidationError[];
//# sourceMappingURL=agent.d.ts.map
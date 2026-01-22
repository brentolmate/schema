/**
 * Hook JSON Validator
 *
 * Validates hook.json structure for Claude Code schema compliance.
 * Validates JSON syntax and structure of event hook definitions.
 */
import type { ValidationError } from './index.js';
/**
 * Validates hook.json structure for schema compliance
 *
 * Expected JSON structure:
 * {
 *   "description": "string describing the hook",
 *   "hooks": {
 *     "EventName": [
 *       {
 *         "matcher": "pattern or object",
 *         "hooks": [
 *           { "type": "command", "command": "shell command" }
 *         ]
 *       }
 *     ]
 *   }
 * }
 *
 * @param rendered - The rendered hook.json content
 * @returns Array of validation errors (empty if valid)
 *
 * @example
 * const errors = validateHookJson(renderedContent);
 * if (errors.length > 0) {
 *   console.error('Validation failed:', errors);
 * }
 */
export declare function validateHookJson(rendered: string): ValidationError[];
//# sourceMappingURL=hook.d.ts.map
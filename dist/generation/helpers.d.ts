/**
 * String Helper Functions for Templates
 *
 * Pure utility functions for formatting domain vocabulary
 * in generated templates. No external dependencies.
 */
/**
 * Converts a string to URL-safe slug format
 * - Lowercase
 * - Replace spaces and non-alphanumeric with hyphens
 * - Remove leading/trailing hyphens
 *
 * @param str - String to slugify
 * @returns Slugified string
 *
 * @example
 * slugify("Software Development") // "software-development"
 * slugify("Hello World!") // "hello-world"
 */
export declare function slugify(str: string): string;
/**
 * Capitalizes the first letter of a string
 * Lowercases the rest
 *
 * @param str - String to capitalize
 * @returns Capitalized string
 *
 * @example
 * capitalize("software") // "Software"
 * capitalize("SOFTWARE") // "Software"
 */
export declare function capitalize(str: string): string;
/**
 * Simple English pluralization
 * - Add 'es' for words ending in s, x, z, ch, sh
 * - Add 's' for everything else
 *
 * @param str - Word to pluralize
 * @returns Pluralized word
 *
 * @example
 * pluralize("phase") // "phases"
 * pluralize("task") // "tasks"
 * pluralize("box") // "boxes"
 */
export declare function pluralize(str: string): string;
/**
 * Formats a list of items with proper punctuation
 * Uses Oxford comma for 3+ items
 *
 * @param items - Array of strings to format
 * @param conjunction - Conjunction to use (default: "and")
 * @returns Formatted list string
 *
 * @example
 * formatList(["a", "b", "c"]) // "a, b, and c"
 * formatList(["a", "b"], "or") // "a or b"
 * formatList(["a"]) // "a"
 * formatList([]) // ""
 */
export declare function formatList(items: string[], conjunction?: string): string;
//# sourceMappingURL=helpers.d.ts.map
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
export function slugify(str) {
    return str
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
}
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
export function capitalize(str) {
    if (!str)
        return '';
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}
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
export function pluralize(str) {
    if (!str)
        return '';
    // Words ending in s, x, z, ch, sh get 'es'
    if (/[sxz]$/.test(str) || /[bcdfgjklmnpqrstvwxz]ch$/.test(str) || /sh$/.test(str)) {
        return str + 'es';
    }
    // Everything else gets 's'
    return str + 's';
}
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
export function formatList(items, conjunction = 'and') {
    if (items.length === 0)
        return '';
    if (items.length === 1)
        return items[0];
    if (items.length === 2)
        return items.join(` ${conjunction} `);
    // Oxford comma for 3+ items
    const allButLast = items.slice(0, -1);
    const last = items[items.length - 1];
    return `${allButLast.join(', ')}, ${conjunction} ${last}`;
}
//# sourceMappingURL=helpers.js.map
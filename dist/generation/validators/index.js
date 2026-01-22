/**
 * Validator Index
 *
 * Aggregates all validators and provides base types.
 * Single entry point for validation operations.
 */
// Re-export skill validators
export { validateSkillFrontmatter, parseYamlFrontmatter, } from './skill.js';
// Re-export agent validators
export { validateAgentFrontmatter } from './agent.js';
// Re-export hook validators
export { validateHookJson } from './hook.js';
/**
 * Validates content based on type
 *
 * Routes to appropriate validator based on the content type.
 * Returns aggregated validation result.
 *
 * @param rendered - The rendered content to validate
 * @param type - The type of content to validate
 * @returns ValidationResult with valid flag and errors array
 *
 * @example
 * const result = validateAll(renderedContent, 'skill');
 * if (!result.valid) {
 *   console.error('Validation failed:', result.errors);
 * }
 */
export async function validateAll(rendered, type) {
    // Import validators dynamically to avoid circular dependencies
    let errors = [];
    switch (type) {
        case 'skill': {
            const { validateSkillFrontmatter: validateSkill } = await import('./skill.js');
            errors = validateSkill(rendered);
            break;
        }
        case 'agent': {
            const { validateAgentFrontmatter: validateAgent } = await import('./agent.js');
            errors = validateAgent(rendered);
            break;
        }
        case 'hook': {
            const { validateHookJson: validateHook } = await import('./hook.js');
            errors = validateHook(rendered);
            break;
        }
        default:
            errors = [{ field: 'type', message: `Unknown validation type: ${type}` }];
    }
    return {
        valid: errors.length === 0,
        errors,
    };
}
//# sourceMappingURL=index.js.map
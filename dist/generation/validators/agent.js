/**
 * Agent Frontmatter Validator
 *
 * Validates SUBAGENT.md YAML frontmatter for Claude Code schema compliance.
 * Parses with gray-matter and checks required fields for agent definitions.
 */
import matter from 'gray-matter';
/**
 * Known Claude Code tool names
 */
const KNOWN_TOOLS = [
    'Read',
    'Write',
    'Edit',
    'MultiEdit',
    'Grep',
    'Glob',
    'Bash',
    'TodoWrite',
    'Task',
    'WebRequest',
    'BrowserActions',
];
/**
 * Creates a validation error
 */
function createError(field, message, line) {
    return { field, message, line };
}
/**
 * Parses YAML frontmatter from rendered content
 */
function parseYamlFrontmatter(rendered) {
    try {
        const parsed = matter(rendered);
        return parsed.data;
    }
    catch (error) {
        if (error instanceof Error) {
            throw new Error(`YAML parsing failed: ${error.message}`);
        }
        throw new Error('YAML parsing failed: unknown error');
    }
}
/**
 * Validates agent name field
 *
 * @param name - The agent name to validate
 * @returns Validation error if invalid, undefined if valid
 */
function validateName(name) {
    if (typeof name !== 'string') {
        return createError('name', 'name must be a string');
    }
    if (name.trim().length === 0) {
        return createError('name', 'name is required');
    }
    return undefined;
}
/**
 * Validates agent description field
 *
 * @param description - The description to validate
 * @returns Validation error if invalid, undefined if valid
 */
function validateDescription(description) {
    if (typeof description !== 'string') {
        return createError('description', 'description must be a string');
    }
    if (description.trim().length === 0) {
        return createError('description', 'description cannot be empty');
    }
    return undefined;
}
/**
 * Validates tools array field
 *
 * @param tools - The tools value to validate
 * @returns Validation error if invalid, undefined if valid
 */
function validateTools(tools) {
    if (tools === undefined || tools === null) {
        return createError('tools', 'tools is required');
    }
    if (!Array.isArray(tools)) {
        return createError('tools', 'tools must be an array');
    }
    if (tools.length === 0) {
        return createError('tools', 'tools cannot be empty');
    }
    // Validate each tool name
    for (let i = 0; i < tools.length; i++) {
        const tool = tools[i];
        if (typeof tool !== 'string') {
            return createError(`tools[${i}]`, 'tool name must be a string');
        }
        if (!KNOWN_TOOLS.includes(tool)) {
            return createError(`tools[${i}]`, `unknown tool "${tool}". Valid tools: ${KNOWN_TOOLS.join(', ')}`);
        }
    }
    return undefined;
}
/**
 * Validates model field
 *
 * @param model - The model value to validate
 * @returns Validation error if invalid, undefined if valid
 */
function validateModel(model) {
    if (model === undefined || model === null) {
        return createError('model', 'model is required');
    }
    if (typeof model !== 'string') {
        return createError('model', 'model must be a string');
    }
    if (model.trim().length === 0) {
        return createError('model', 'model cannot be empty');
    }
    // 'inherit' means use the same model as the main agent
    // Otherwise should be a valid model identifier
    if (model !== 'inherit' && !KNOWN_TOOLS.includes(model)) {
        // Allow arbitrary model identifiers (could be Claude models, etc.)
        // Just validate it's a non-empty string (already done above)
    }
    return undefined;
}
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
export function validateAgentFrontmatter(rendered) {
    const errors = [];
    let data;
    try {
        data = parseYamlFrontmatter(rendered);
    }
    catch (error) {
        errors.push(createError('yaml', error instanceof Error ? error.message : 'Failed to parse YAML frontmatter'));
        return errors;
    }
    // Check for frontmatter presence
    if (Object.keys(data).length === 0) {
        errors.push(createError('frontmatter', 'No YAML frontmatter found'));
        return errors;
    }
    // Validate required fields
    const nameError = validateName(data.name);
    if (nameError) {
        errors.push(nameError);
    }
    const descriptionError = validateDescription(data.description);
    if (descriptionError) {
        errors.push(descriptionError);
    }
    const toolsError = validateTools(data.tools);
    if (toolsError) {
        errors.push(toolsError);
    }
    const modelError = validateModel(data.model);
    if (modelError) {
        errors.push(modelError);
    }
    return errors;
}
//# sourceMappingURL=agent.js.map
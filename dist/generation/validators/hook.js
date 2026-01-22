/**
 * Hook JSON Validator
 *
 * Validates hook.json structure for Claude Code schema compliance.
 * Validates JSON syntax and structure of event hook definitions.
 */
/**
 * Known event names for Claude Code hooks
 */
const KNOWN_EVENTS = [
    'PreToolUse',
    'PostToolUse',
    'PreResponse',
    'PostResponse',
    'Start',
    'Stop',
];
/**
 * Known hook types
 */
const KNOWN_HOOK_TYPES = ['command', 'notification'];
/**
 * Creates a validation error
 */
function createError(field, message, line) {
    return { field, message, line };
}
/**
 * Parses JSON from rendered content
 */
function parseHookJson(rendered) {
    try {
        return JSON.parse(rendered);
    }
    catch (error) {
        if (error instanceof Error) {
            throw new Error(`JSON parsing failed: ${error.message}`);
        }
        throw new Error('JSON parsing failed: unknown error');
    }
}
/**
 * Validates the top-level hook file structure
 *
 * Expected structure:
 * {
 *   description: string,
 *   hooks: {
 *     EventName: [{ matcher, hooks: [{ type, command }] }]
 *   }
 * }
 */
function validateTopLevelStructure(data) {
    const errors = [];
    // Validate description field
    if (data.description === undefined || data.description === null) {
        errors.push(createError('description', 'description is required'));
    }
    else if (typeof data.description !== 'string') {
        errors.push(createError('description', 'description must be a string'));
    }
    // Validate hooks object
    if (data.hooks === undefined || data.hooks === null) {
        errors.push(createError('hooks', 'hooks object is required'));
    }
    else if (typeof data.hooks !== 'object' || Array.isArray(data.hooks)) {
        errors.push(createError('hooks', 'hooks must be an object'));
    }
    return errors;
}
/**
 * Validates event name
 */
function validateEventName(eventName) {
    if (!KNOWN_EVENTS.includes(eventName)) {
        return createError(`hooks.${eventName}`, `unknown event "${eventName}". Valid events: ${KNOWN_EVENTS.join(', ')}`);
    }
    return undefined;
}
/**
 * Validates hook array structure
 *
 * Expected structure for each hook entry:
 * {
 *   matcher: string | object,
 *   hooks: [
 *     { type: 'command' | 'notification', command: string }
 *   ]
 * }
 */
function validateHookArray(eventName, hookEntries) {
    const errors = [];
    if (!Array.isArray(hookEntries)) {
        errors.push(createError(`hooks.${eventName}`, `hooks for "${eventName}" must be an array`));
        return errors;
    }
    for (let i = 0; i < hookEntries.length; i++) {
        const entry = hookEntries[i];
        if (typeof entry !== 'object' || entry === null) {
            errors.push(createError(`hooks.${eventName}[${i}]`, 'hook entry must be an object'));
            continue;
        }
        const entryObj = entry;
        // Validate matcher field
        if (entryObj.matcher === undefined || entryObj.matcher === null) {
            errors.push(createError(`hooks.${eventName}[${i}].matcher`, 'matcher is required'));
        }
        // Validate hooks array
        if (entryObj.hooks === undefined || entryObj.hooks === null) {
            errors.push(createError(`hooks.${eventName}[${i}].hooks`, 'hooks array is required'));
        }
        else if (!Array.isArray(entryObj.hooks)) {
            errors.push(createError(`hooks.${eventName}[${i}].hooks`, 'hooks must be an array'));
        }
        else {
            // Validate each hook in the array
            for (let j = 0; j < entryObj.hooks.length; j++) {
                const hook = entryObj.hooks[j];
                if (typeof hook !== 'object' || hook === null) {
                    errors.push(createError(`hooks.${eventName}[${i}].hooks[${j}]`, 'hook must be an object'));
                    continue;
                }
                const hookObj = hook;
                // Validate type field
                if (hookObj.type === undefined || hookObj.type === null) {
                    errors.push(createError(`hooks.${eventName}[${i}].hooks[${j}].type`, 'hook type is required'));
                }
                else if (typeof hookObj.type !== 'string') {
                    errors.push(createError(`hooks.${eventName}[${i}].hooks[${j}].type`, 'hook type must be a string'));
                }
                else if (!KNOWN_HOOK_TYPES.includes(hookObj.type)) {
                    errors.push(createError(`hooks.${eventName}[${i}].hooks[${j}].type`, `unknown hook type "${hookObj.type}". Valid types: ${KNOWN_HOOK_TYPES.join(', ')}`));
                }
                // Validate command field for command-type hooks
                if (hookObj.type === 'command') {
                    if (hookObj.command === undefined || hookObj.command === null) {
                        errors.push(createError(`hooks.${eventName}[${i}].hooks[${j}].command`, 'command is required for command-type hooks'));
                    }
                    else if (typeof hookObj.command !== 'string') {
                        errors.push(createError(`hooks.${eventName}[${i}].hooks[${j}].command`, 'command must be a string'));
                    }
                }
            }
        }
    }
    return errors;
}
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
export function validateHookJson(rendered) {
    const errors = [];
    let data;
    try {
        data = parseHookJson(rendered);
    }
    catch (error) {
        errors.push(createError('json', error instanceof Error ? error.message : 'Failed to parse JSON'));
        return errors;
    }
    // Validate top-level structure
    errors.push(...validateTopLevelStructure(data));
    // If hooks object exists and is valid, validate each event
    if (typeof data.hooks === 'object' && data.hooks !== null && !Array.isArray(data.hooks)) {
        const hooksObj = data.hooks;
        for (const [eventName, hookEntries] of Object.entries(hooksObj)) {
            // Validate event name
            const eventNameError = validateEventName(eventName);
            if (eventNameError) {
                errors.push(eventNameError);
            }
            // Validate hook array for this event
            errors.push(...validateHookArray(eventName, hookEntries));
        }
    }
    return errors;
}
//# sourceMappingURL=hook.js.map
/**
 * Hook JSON Validator
 *
 * Validates hook.json structure for Claude Code schema compliance.
 * Validates JSON syntax and structure of event hook definitions.
 */

import type { ValidationError } from './index.js';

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
] as const;

/**
 * Known hook types
 */
const KNOWN_HOOK_TYPES = ['command', 'notification'] as const;

/**
 * Creates a validation error
 */
function createError(
  field: string,
  message: string,
  line?: number
): ValidationError {
  return { field, message, line };
}

/**
 * Parses JSON from rendered content
 */
function parseHookJson(rendered: string): Record<string, unknown> {
  try {
    return JSON.parse(rendered) as Record<string, unknown>;
  } catch (error) {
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
function validateTopLevelStructure(
  data: Record<string, unknown>
): ValidationError[] {
  const errors: ValidationError[] = [];

  // Validate description field
  if (data.description === undefined || data.description === null) {
    errors.push(createError('description', 'description is required'));
  } else if (typeof data.description !== 'string') {
    errors.push(createError('description', 'description must be a string'));
  }

  // Validate hooks object
  if (data.hooks === undefined || data.hooks === null) {
    errors.push(createError('hooks', 'hooks object is required'));
  } else if (typeof data.hooks !== 'object' || Array.isArray(data.hooks)) {
    errors.push(createError('hooks', 'hooks must be an object'));
  }

  return errors;
}

/**
 * Validates event name
 */
function validateEventName(eventName: string): ValidationError | undefined {
  if (!KNOWN_EVENTS.includes(eventName as typeof KNOWN_EVENTS[number])) {
    return createError(
      `hooks.${eventName}`,
      `unknown event "${eventName}". Valid events: ${KNOWN_EVENTS.join(', ')}`
    );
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
function validateHookArray(
  eventName: string,
  hookEntries: unknown
): ValidationError[] {
  const errors: ValidationError[] = [];

  if (!Array.isArray(hookEntries)) {
    errors.push(
      createError(`hooks.${eventName}`, `hooks for "${eventName}" must be an array`)
    );
    return errors;
  }

  for (let i = 0; i < hookEntries.length; i++) {
    const entry = hookEntries[i];
    if (typeof entry !== 'object' || entry === null) {
      errors.push(
        createError(`hooks.${eventName}[${i}]`, 'hook entry must be an object')
      );
      continue;
    }

    const entryObj = entry as Record<string, unknown>;

    // Validate matcher field
    if (entryObj.matcher === undefined || entryObj.matcher === null) {
      errors.push(
        createError(`hooks.${eventName}[${i}].matcher`, 'matcher is required')
      );
    }

    // Validate hooks array
    if (entryObj.hooks === undefined || entryObj.hooks === null) {
      errors.push(
        createError(`hooks.${eventName}[${i}].hooks`, 'hooks array is required')
      );
    } else if (!Array.isArray(entryObj.hooks)) {
      errors.push(
        createError(`hooks.${eventName}[${i}].hooks`, 'hooks must be an array')
      );
    } else {
      // Validate each hook in the array
      for (let j = 0; j < entryObj.hooks.length; j++) {
        const hook = entryObj.hooks[j];
        if (typeof hook !== 'object' || hook === null) {
          errors.push(
            createError(
              `hooks.${eventName}[${i}].hooks[${j}]`,
              'hook must be an object'
            )
          );
          continue;
        }

        const hookObj = hook as Record<string, unknown>;

        // Validate type field
        if (hookObj.type === undefined || hookObj.type === null) {
          errors.push(
            createError(
              `hooks.${eventName}[${i}].hooks[${j}].type`,
              'hook type is required'
            )
          );
        } else if (typeof hookObj.type !== 'string') {
          errors.push(
            createError(
              `hooks.${eventName}[${i}].hooks[${j}].type`,
              'hook type must be a string'
            )
          );
        } else if (
          !KNOWN_HOOK_TYPES.includes(hookObj.type as typeof KNOWN_HOOK_TYPES[number])
        ) {
          errors.push(
            createError(
              `hooks.${eventName}[${i}].hooks[${j}].type`,
              `unknown hook type "${hookObj.type}". Valid types: ${KNOWN_HOOK_TYPES.join(', ')}`
            )
          );
        }

        // Validate command field for command-type hooks
        if (hookObj.type === 'command') {
          if (hookObj.command === undefined || hookObj.command === null) {
            errors.push(
              createError(
                `hooks.${eventName}[${i}].hooks[${j}].command`,
                'command is required for command-type hooks'
              )
            );
          } else if (typeof hookObj.command !== 'string') {
            errors.push(
              createError(
                `hooks.${eventName}[${i}].hooks[${j}].command`,
                'command must be a string'
              )
            );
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
export function validateHookJson(rendered: string): ValidationError[] {
  const errors: ValidationError[] = [];

  let data: Record<string, unknown>;
  try {
    data = parseHookJson(rendered);
  } catch (error) {
    errors.push(
      createError(
        'json',
        error instanceof Error ? error.message : 'Failed to parse JSON'
      )
    );
    return errors;
  }

  // Validate top-level structure
  errors.push(...validateTopLevelStructure(data));

  // If hooks object exists and is valid, validate each event
  if (typeof data.hooks === 'object' && data.hooks !== null && !Array.isArray(data.hooks)) {
    const hooksObj = data.hooks as Record<string, unknown>;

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

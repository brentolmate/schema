/**
 * CLI Error Categorization and Formatting
 *
 * Provides structured error types with category-based formatting
 * for user-friendly, actionable error messages.
 */

import chalk from 'chalk';

/**
 * Error categories for classification and color coding
 */
export enum ErrorCategory {
  /** User error: incorrect input, invalid command usage */
  USER = 'user',
  /** System error: environment issues, permissions, network */
  SYSTEM = 'system',
  /** Validation error: data validation failures, schema issues */
  VALIDATION = 'validation',
  /** Installation error: missing dependencies, setup issues */
  INSTALLATION = 'installation',
}

/**
 * Icons for each error category
 */
const CATEGORY_ICONS: Record<ErrorCategory, string> = {
  [ErrorCategory.USER]: '',
  [ErrorCategory.SYSTEM]: '',
  [ErrorCategory.VALIDATION]: '',
  [ErrorCategory.INSTALLATION]: '',
};

/**
 * Chalk color functions for each error category
 */
const CATEGORY_COLORS: Record<ErrorCategory, (msg: string) => string> = {
  [ErrorCategory.USER]: chalk.red,
  [ErrorCategory.SYSTEM]: chalk.yellow,
  [ErrorCategory.VALIDATION]: chalk.magenta,
  [ErrorCategory.INSTALLATION]: chalk.cyan,
};

/**
 * Structured CLI error with category and recovery information
 */
export class CliError extends Error {
  constructor(
    message: string,
    public category: ErrorCategory,
    public recoverable: boolean = false,
    public fixCommand?: string,
    public context?: string
  ) {
    super(message);
    this.name = 'CliError';
    Error.captureStackTrace?.(this, CliError);
  }

  /**
   * Format this error for console output
   */
  toString(): string {
    return formatCliError(this);
  }
}

/**
 * Format a CliError for console output with color coding
 * @param error The error to format
 * @returns Formatted error string
 */
export function formatCliError(error: unknown): string {
  // If it's a CliError, format with category-specific styling
  if (error instanceof CliError) {
    const colorFn = CATEGORY_COLORS[error.category];
    const icon = CATEGORY_ICONS[error.category];
    const parts: string[] = [];

    // Main error message with color
    parts.push(chalk.bold(colorFn(`${icon} ${error.message}`)));

    // Add context if present
    if (error.context) {
      parts.push(chalk.dim(`\nContext: ${error.context}`));
    }

    // Add fix command if recoverable
    if (error.recoverable && error.fixCommand) {
      parts.push(chalk.green(`\nFix: ${error.fixCommand}`));
    }

    // Add recoverable hint
    if (error.recoverable && !error.fixCommand) {
      parts.push(chalk.dim('\nThis error is recoverable. Try again with corrected input.'));
    }

    return parts.join('');
  }

  // If it's a standard Error, format simply
  if (error instanceof Error) {
    return chalk.red(`Error: ${error.message}`);
  }

  // If it's a string or unknown, wrap in error format
  return chalk.red(`Error: ${String(error)}`);
}

/**
 * Common error types for quick creation
 */
export const ErrorType = {
  /** Domain model file not found */
  DOMAIN_NOT_FOUND: 'DOMAIN_NOT_FOUND',
  /** LLM generation failed */
  GENERATION_FAILED: 'GENERATION_FAILED',
  /** Validation failed */
  VALIDATION_FAILED: 'VALIDATION_FAILED',
  /** Installation collision */
  INSTALLATION_COLLISION: 'INSTALLATION_COLLISION',
  /** Permission denied */
  PERMISSION_DENIED: 'PERMISSION_DENIED',
  /** Network error */
  NETWORK_ERROR: 'NETWORK_ERROR',
  /** Invalid input */
  INVALID_INPUT: 'INVALID_INPUT',
  /** File system error */
  FILE_SYSTEM_ERROR: 'FILE_SYSTEM_ERROR',
  /** Missing dependency */
  MISSING_DEPENDENCY: 'MISSING_DEPENDENCY',
  /** Configuration error */
  CONFIGURATION_ERROR: 'CONFIGURATION_ERROR',
} as const;

/**
 * Error type definitions with their categories and default messages
 */
interface ErrorDefinition {
  category: ErrorCategory;
  defaultMessage: string;
  fixCommand?: string;
  recoverable?: boolean;
}

const ERROR_DEFINITIONS: Record<string, ErrorDefinition> = {
  [ErrorType.DOMAIN_NOT_FOUND]: {
    category: ErrorCategory.USER,
    defaultMessage: 'Domain model not found',
    fixCommand: 'Run "schema interview <domain>" to create a domain model first',
  },
  [ErrorType.GENERATION_FAILED]: {
    category: ErrorCategory.SYSTEM,
    defaultMessage: 'Content generation failed',
    fixCommand: 'Check your API key and connection, or use --template-only',
  },
  [ErrorType.VALIDATION_FAILED]: {
    category: ErrorCategory.VALIDATION,
    defaultMessage: 'Validation failed',
    fixCommand: 'Review the validation errors above and fix the domain model',
  },
  [ErrorType.INSTALLATION_COLLISION]: {
    category: ErrorCategory.VALIDATION,
    defaultMessage: 'Installation collision detected',
    fixCommand: 'Use --force to overwrite or --dry-run to preview changes',
  },
  [ErrorType.PERMISSION_DENIED]: {
    category: ErrorCategory.SYSTEM,
    defaultMessage: 'Permission denied',
    fixCommand: 'Check file permissions and try again',
  },
  [ErrorType.NETWORK_ERROR]: {
    category: ErrorCategory.SYSTEM,
    defaultMessage: 'Network error occurred',
    fixCommand: 'Check your internet connection and try again',
  },
  [ErrorType.INVALID_INPUT]: {
    category: ErrorCategory.USER,
    defaultMessage: 'Invalid input provided',
    recoverable: true,
  },
  [ErrorType.FILE_SYSTEM_ERROR]: {
    category: ErrorCategory.SYSTEM,
    defaultMessage: 'File system error',
    fixCommand: 'Check that the target directory exists and is writable',
  },
  [ErrorType.MISSING_DEPENDENCY]: {
    category: ErrorCategory.INSTALLATION,
    defaultMessage: 'Missing required dependency',
    fixCommand: 'Run "npm install" to install dependencies',
  },
  [ErrorType.CONFIGURATION_ERROR]: {
    category: ErrorCategory.INSTALLATION,
    defaultMessage: 'Configuration error',
    fixCommand: 'Check your environment variables and settings',
  },
};

/**
 * Create a pre-configured CliError for common error scenarios
 * @param type The error type from ErrorType
 * @param message Optional custom message (overrides default)
 * @param context Additional context about the error
 * @returns A configured CliError instance
 */
export function createError(
  type: string,
  message?: string,
  context?: string
): CliError {
  const def = ERROR_DEFINITIONS[type];
  if (!def) {
    // Fallback for unknown error types
    return new CliError(
      message || 'Unknown error occurred',
      ErrorCategory.SYSTEM,
      false,
      undefined,
      context
    );
  }

  return new CliError(
    message || def.defaultMessage,
    def.category,
    def.recoverable || false,
    def.fixCommand,
    context
  );
}

/**
 * Type guard to check if an error is recoverable
 * @param error The error to check
 * @returns true if the error is a recoverable CliError
 */
export function isRecoverable(error: unknown): error is CliError {
  return error instanceof CliError && error.recoverable === true;
}

/**
 * Type guard to check if an error is a CliError
 * @param error The error to check
 * @returns true if the error is a CliError
 */
export function isCliError(error: unknown): error is CliError {
  return error instanceof CliError;
}

/**
 * Get the category of an error
 * @param error The error to categorize
 * @returns The error category or USER as default
 */
export function getErrorCategory(error: unknown): ErrorCategory {
  if (error instanceof CliError) {
    return error.category;
  }
  return ErrorCategory.USER;
}

/**
 * Log an error to console with formatting
 * @param error The error to log
 */
export function logError(error: unknown): void {
  console.error(formatCliError(error));
}

/**
 * Create a domain not found error
 * @param domain The domain name that wasn't found
 * @returns Configured CliError
 */
export function domainNotFound(domain: string): CliError {
  return new CliError(
    `Domain "${domain}" not found`,
    ErrorCategory.USER,
    false,
    'Run "schema interview <domain>" to create a domain model',
    `Looking for: .planning/domains/${domain}/model.md`
  );
}

/**
 * Create a validation error with details
 * @param message The validation message
 * @param details Additional validation details
 * @returns Configured CliError
 */
export function validationFailed(message: string, details?: string[]): CliError {
  const context = details ? details.join('\n') : undefined;
  return new CliError(
    message,
    ErrorCategory.VALIDATION,
    false,
    'Review the validation errors and fix the domain model',
    context
  );
}

/**
 * Create an installation collision error
 * @param path The path where collision occurred
 * @returns Configured CliError
 */
export function installationCollision(path: string): CliError {
  return new CliError(
    `File collision at: ${path}`,
    ErrorCategory.VALIDATION,
    true,
    'Use --force to overwrite existing files',
    `Target file already exists`
  );
}

/**
 * Create a permission denied error
 * @param path The path that couldn't be accessed
 * @returns Configured CliError
 */
export function permissionDenied(path: string): CliError {
  return new CliError(
    `Permission denied: ${path}`,
    ErrorCategory.SYSTEM,
    false,
    'Check file permissions and try again',
    `Cannot write to target location`
  );
}

/**
 * Create a generation failed error
 * @param reason The reason for failure
 * @returns Configured CliError
 */
export function generationFailed(reason?: string): CliError {
  return new CliError(
    reason || 'Content generation failed',
    ErrorCategory.SYSTEM,
    true,
    'Check your API key and connection, or use --template-only',
    'LLM API request failed'
  );
}

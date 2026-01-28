/**
 * CLI Error Categorization and Formatting
 *
 * Provides structured error types with category-based formatting
 * for user-friendly, actionable error messages.
 */
/**
 * Error categories for classification and color coding
 */
export declare enum ErrorCategory {
    /** User error: incorrect input, invalid command usage */
    USER = "user",
    /** System error: environment issues, permissions, network */
    SYSTEM = "system",
    /** Validation error: data validation failures, schema issues */
    VALIDATION = "validation",
    /** Installation error: missing dependencies, setup issues */
    INSTALLATION = "installation"
}
/**
 * Structured CLI error with category and recovery information
 */
export declare class CliError extends Error {
    category: ErrorCategory;
    recoverable: boolean;
    fixCommand?: string | undefined;
    context?: string | undefined;
    constructor(message: string, category: ErrorCategory, recoverable?: boolean, fixCommand?: string | undefined, context?: string | undefined);
    /**
     * Format this error for console output
     */
    toString(): string;
}
/**
 * Format a CliError for console output with color coding
 * @param error The error to format
 * @returns Formatted error string
 */
export declare function formatCliError(error: unknown): string;
/**
 * Common error types for quick creation
 */
export declare const ErrorType: {
    /** Domain model file not found */
    readonly DOMAIN_NOT_FOUND: "DOMAIN_NOT_FOUND";
    /** LLM generation failed */
    readonly GENERATION_FAILED: "GENERATION_FAILED";
    /** Validation failed */
    readonly VALIDATION_FAILED: "VALIDATION_FAILED";
    /** Installation collision */
    readonly INSTALLATION_COLLISION: "INSTALLATION_COLLISION";
    /** Permission denied */
    readonly PERMISSION_DENIED: "PERMISSION_DENIED";
    /** Network error */
    readonly NETWORK_ERROR: "NETWORK_ERROR";
    /** Invalid input */
    readonly INVALID_INPUT: "INVALID_INPUT";
    /** File system error */
    readonly FILE_SYSTEM_ERROR: "FILE_SYSTEM_ERROR";
    /** Missing dependency */
    readonly MISSING_DEPENDENCY: "MISSING_DEPENDENCY";
    /** Configuration error */
    readonly CONFIGURATION_ERROR: "CONFIGURATION_ERROR";
};
/**
 * Create a pre-configured CliError for common error scenarios
 * @param type The error type from ErrorType
 * @param message Optional custom message (overrides default)
 * @param context Additional context about the error
 * @returns A configured CliError instance
 */
export declare function createError(type: string, message?: string, context?: string): CliError;
/**
 * Type guard to check if an error is recoverable
 * @param error The error to check
 * @returns true if the error is a recoverable CliError
 */
export declare function isRecoverable(error: unknown): error is CliError;
/**
 * Type guard to check if an error is a CliError
 * @param error The error to check
 * @returns true if the error is a CliError
 */
export declare function isCliError(error: unknown): error is CliError;
/**
 * Get the category of an error
 * @param error The error to categorize
 * @returns The error category or USER as default
 */
export declare function getErrorCategory(error: unknown): ErrorCategory;
/**
 * Log an error to console with formatting
 * @param error The error to log
 */
export declare function logError(error: unknown): void;
/**
 * Create a domain not found error
 * @param domain The domain name that wasn't found
 * @returns Configured CliError
 */
export declare function domainNotFound(domain: string): CliError;
/**
 * Create a validation error with details
 * @param message The validation message
 * @param details Additional validation details
 * @returns Configured CliError
 */
export declare function validationFailed(message: string, details?: string[]): CliError;
/**
 * Create an installation collision error
 * @param path The path where collision occurred
 * @returns Configured CliError
 */
export declare function installationCollision(path: string): CliError;
/**
 * Create a permission denied error
 * @param path The path that couldn't be accessed
 * @returns Configured CliError
 */
export declare function permissionDenied(path: string): CliError;
/**
 * Create a generation failed error
 * @param reason The reason for failure
 * @returns Configured CliError
 */
export declare function generationFailed(reason?: string): CliError;
//# sourceMappingURL=errors.d.ts.map
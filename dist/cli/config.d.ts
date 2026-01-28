/**
 * CLI Configuration and State Persistence
 *
 * Uses the `conf` package to store CLI state in XDG config directory.
 * On macOS/Linux: ~/.config/schema/config.json
 * On Windows: %APPDATA%/schema/config.json
 */
import Conf from 'conf';
/**
 * Schema for configuration validation
 */
interface SchemaConfig {
    completedTutorial: boolean;
    tutorialVersion: string;
    tutorialDomain: string | null;
    seenWelcome: boolean;
    [key: string]: unknown;
}
/**
 * Global config instance for the Schema CLI
 * projectName determines the config file location
 */
export declare const schemaConfig: Conf<SchemaConfig>;
/**
 * Check if this is the first run of the CLI
 * @returns true if user hasn't completed the tutorial
 */
export declare function isFirstRun(): boolean;
/**
 * Mark the tutorial as completed
 * @param version The tutorial version that was completed
 */
export declare function markTutorialComplete(version?: string): void;
/**
 * Get the domain used for the tutorial
 * @returns The tutorial domain name or null
 */
export declare function getTutorialDomain(): string | null;
/**
 * Set the domain used for the tutorial
 * @param domain The domain name
 */
export declare function setTutorialDomain(domain: string): void;
/**
 * Check if a specific feature version has been seen
 * @param featureName The feature identifier (e.g., "customPrompts")
 * @param version The version to check
 * @returns true if the feature was already seen for this version
 */
export declare function isFirstRunForVersion(featureName: string, version: string): boolean;
/**
 * Mark a feature version as seen
 * @param featureName The feature identifier
 * @param version The version to mark
 */
export declare function markFeatureSeen(featureName: string, version: string): void;
/**
 * Check if user has seen the welcome message
 * @returns true if welcome was shown
 */
export declare function hasSeenWelcome(): boolean;
/**
 * Mark welcome message as shown
 */
export declare function markWelcomeSeen(): void;
/**
 * Clear all config (useful for testing)
 * This deletes the entire config file
 */
export declare function clearConfig(): void;
/**
 * Get the config file path for debugging
 * @returns Absolute path to the config file
 */
export declare function getConfigPath(): string;
export {};
//# sourceMappingURL=config.d.ts.map
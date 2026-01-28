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
  // Tutorial completion tracking
  completedTutorial: boolean;
  tutorialVersion: string;
  tutorialDomain: string | null;

  // Feature flags for first-run detection
  seenWelcome: boolean;

  // Per-version feature detection
  // Keys like "seenFeature_0.2.0_customPrompts"
  [key: string]: unknown;
}

/**
 * Global config instance for the Schema CLI
 * projectName determines the config file location
 */
export const schemaConfig = new Conf<SchemaConfig>({
  projectName: 'schema',
  projectVersion: '0.1.0',
  defaults: {
    completedTutorial: false,
    tutorialVersion: '0.0.0',
    tutorialDomain: null,
    seenWelcome: false,
  },
});

/**
 * Check if this is the first run of the CLI
 * @returns true if user hasn't completed the tutorial
 */
export function isFirstRun(): boolean {
  return !schemaConfig.has('completedTutorial') || !schemaConfig.get('completedTutorial');
}

/**
 * Mark the tutorial as completed
 * @param version The tutorial version that was completed
 */
export function markTutorialComplete(version = '0.1.0'): void {
  schemaConfig.set('completedTutorial', true);
  schemaConfig.set('tutorialVersion', version);
}

/**
 * Get the domain used for the tutorial
 * @returns The tutorial domain name or null
 */
export function getTutorialDomain(): string | null {
  const domain = schemaConfig.get('tutorialDomain');
  return typeof domain === 'string' ? domain : null;
}

/**
 * Set the domain used for the tutorial
 * @param domain The domain name
 */
export function setTutorialDomain(domain: string): void {
  schemaConfig.set('tutorialDomain', domain);
}

/**
 * Check if a specific feature version has been seen
 * @param featureName The feature identifier (e.g., "customPrompts")
 * @param version The version to check
 * @returns true if the feature was already seen for this version
 */
export function isFirstRunForVersion(featureName: string, version: string): boolean {
  const key = `seenFeature_${version}_${featureName}`;
  return !schemaConfig.has(key) || !schemaConfig.get(key);
}

/**
 * Mark a feature version as seen
 * @param featureName The feature identifier
 * @param version The version to mark
 */
export function markFeatureSeen(featureName: string, version: string): void {
  const key = `seenFeature_${version}_${featureName}`;
  schemaConfig.set(key, true);
}

/**
 * Check if user has seen the welcome message
 * @returns true if welcome was shown
 */
export function hasSeenWelcome(): boolean {
  return schemaConfig.get('seenWelcome') === true;
}

/**
 * Mark welcome message as shown
 */
export function markWelcomeSeen(): void {
  schemaConfig.set('seenWelcome', true);
}

/**
 * Clear all config (useful for testing)
 * This deletes the entire config file
 */
export function clearConfig(): void {
  schemaConfig.clear();
}

/**
 * Get the config file path for debugging
 * @returns Absolute path to the config file
 */
export function getConfigPath(): string {
  return schemaConfig.path;
}

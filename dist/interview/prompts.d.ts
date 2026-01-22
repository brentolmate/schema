/**
 * Inquirer prompt definitions for interview system
 * Provides user interaction utilities with styled terminal output
 */
import { input } from '@inquirer/prompts';
import { confirm } from '@inquirer/prompts';
import { checkbox } from '@inquirer/prompts';
import type { ConversationState } from './types.js';
/**
 * Asks user for the domain name
 * @returns Promise resolving to the entered domain name
 */
export declare function askDomainName(): Promise<string>;
/**
 * Asks an open-ended question with dynamic context
 * @param context - Context message to display before the question
 * @returns Promise resolving to the user's response
 */
export declare function askOpenEnded(context: string): Promise<string>;
/**
 * Asks a yes/no confirmation question
 * @param message - The confirmation message
 * @param defaultValue - Default answer (true = yes)
 * @returns Promise resolving to boolean (true = confirmed)
 */
export declare function askConfirm(message: string, defaultValue?: boolean): Promise<boolean>;
/**
 * Displays a running summary of the interview progress
 * @param state - Current conversation state
 */
export declare function showRunningSummary(state: ConversationState): void;
/**
 * Asks user what they want to do next in the interview
 * @param state - Current conversation state
 * @returns Promise resolving to the selected action
 */
export declare function askToRevise(state: ConversationState): Promise<'continue' | 'revise' | 'add' | 'confirm'>;
/**
 * Asks which concept the user wants to revise
 * @param state - Current conversation state
 * @returns Promise resolving to the concept key to revise
 */
export declare function selectConceptToRevise(state: ConversationState): Promise<string | null>;
/**
 * Asks for revision details for a concept
 * @param conceptName - The name of the concept being revised
 * @param currentValue - Current value to show for reference
 * @returns Promise resolving to the revised information
 */
export declare function askConceptRevision(conceptName: string, currentValue?: string): Promise<string>;
/**
 * Shows a welcome message at the start of the interview
 * @param domainName - The domain being modeled
 */
export declare function showWelcome(domainName: string): void;
/**
 * Shows a farewell message when interview is complete
 */
export declare function showFarewell(): void;
export { input, confirm, checkbox };
//# sourceMappingURL=prompts.d.ts.map
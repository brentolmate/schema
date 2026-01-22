/**
 * Inquirer prompt definitions for interview system
 * Provides user interaction utilities with styled terminal output
 */
import { input } from '@inquirer/prompts';
import { confirm } from '@inquirer/prompts';
import { checkbox } from '@inquirer/prompts';
import chalk from 'chalk';
/**
 * Asks user for the domain name
 * @returns Promise resolving to the entered domain name
 */
export async function askDomainName() {
    const defaultDomain = process.cwd().split('/').pop() ?? 'my-domain';
    const domainName = await input({
        message: chalk.cyan('What domain are we modeling today?'),
        default: defaultDomain,
        validate: (input) => {
            if (!input || input.trim().length === 0) {
                return chalk.yellow('Domain name cannot be empty');
            }
            // Allow alphanumeric, hyphens, underscores, and spaces
            if (!/^[a-zA-Z0-9_\-\s]+$/.test(input)) {
                return chalk.yellow('Domain name can only contain letters, numbers, hyphens, and underscores');
            }
            return true;
        }
    });
    return domainName.trim();
}
/**
 * Asks an open-ended question with dynamic context
 * @param context - Context message to display before the question
 * @returns Promise resolving to the user's response
 */
export async function askOpenEnded(context) {
    const response = await input({
        message: chalk.cyan(context),
        validate: (input) => {
            if (input.trim().length < 10) {
                return chalk.yellow('Please provide a bit more detail (at least 10 characters)');
            }
            return true;
        }
    });
    return response.trim();
}
/**
 * Asks a yes/no confirmation question
 * @param message - The confirmation message
 * @param defaultValue - Default answer (true = yes)
 * @returns Promise resolving to boolean (true = confirmed)
 */
export async function askConfirm(message, defaultValue = true) {
    return await confirm({
        message: chalk.green(message),
        default: defaultValue
    });
}
/**
 * Displays a running summary of the interview progress
 * @param state - Current conversation state
 */
export function showRunningSummary(state) {
    console.log('\n' + chalk.bold.blue('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━'));
    console.log(chalk.bold.blue('  Interview Progress Summary'));
    console.log(chalk.bold.blue('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n'));
    // Current phase
    console.log(chalk.gray('Current Phase:') + ' ' + chalk.yellow(formatPhase(state.phase)));
    // Domain name if available
    const domainName = state.extractedModel?.meta?.domainName;
    if (domainName) {
        console.log(chalk.gray('Domain:') + ' ' + chalk.white(domainName));
    }
    // Messages exchanged
    const messageCount = state.messages.length;
    console.log(chalk.gray('Messages:') + ' ' + chalk.white(messageCount.toString()));
    // Extracted concepts
    console.log('\n' + chalk.gray('Concepts extracted:'));
    const concepts = state.extractedModel?.concepts;
    if (concepts) {
        const universalConcepts = ['project', 'unit', 'phase', 'artifact', 'degradation', 'verification'];
        let extractedCount = 0;
        for (const concept of universalConcepts) {
            const extracted = concepts[concept];
            if (extracted) {
                extractedCount++;
                const name = extracted.name || concept;
                const synonyms = extracted.synonyms?.length ? chalk.gray(`(${extracted.synonyms.join(', ')})`) : '';
                console.log(chalk.green('  ✓') + ' ' + chalk.white(capitalize(concept)) + ': ' + name + ' ' + synonyms);
            }
            else {
                console.log(chalk.gray('  ○') + ' ' + chalk.dim(capitalize(concept)));
            }
        }
        const progress = (extractedCount / universalConcepts.length) * 100;
        console.log('\n' + chalk.gray('Progress:') + ' ' + extractedCount + '/6 concepts (' + Math.round(progress) + '%)');
    }
    // Contradictions if any
    if (state.contradictions.length > 0) {
        console.log('\n' + chalk.yellow('⚠ Contradictions to resolve: ') + state.contradictions.length);
    }
    console.log(chalk.bold.blue('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n'));
}
/**
 * Asks user what they want to do next in the interview
 * @param state - Current conversation state
 * @returns Promise resolving to the selected action
 */
export async function askToRevise(state) {
    const options = [
        { value: 'continue', name: chalk.green('Continue') + ' - Keep exploring with follow-up questions' },
        { value: 'add', name: chalk.blue('Add more') + ' - Provide additional information' },
        { value: 'revise', name: chalk.yellow('Revise') + ' - Correct or update a specific concept' },
        { value: 'confirm', name: chalk.cyan('Confirm') + ' - Review and complete the interview' }
    ];
    // Disable confirm if we don't have enough concepts yet
    const hasAllConcepts = state.extractedModel?.concepts &&
        Object.keys(state.extractedModel.concepts).length >= 4;
    if (!hasAllConcepts) {
        options.pop(); // Remove confirm option
    }
    const action = await input({
        message: chalk.cyan('What would you like to do?'),
        default: 'continue'
    });
    // Map input to action type
    if (action.toLowerCase().includes('confirm'))
        return 'confirm';
    if (action.toLowerCase().includes('revise') || action.toLowerCase().includes('correct'))
        return 'revise';
    if (action.toLowerCase().includes('add') || action.toLowerCase().includes('more'))
        return 'add';
    return 'continue';
}
/**
 * Asks which concept the user wants to revise
 * @param state - Current conversation state
 * @returns Promise resolving to the concept key to revise
 */
export async function selectConceptToRevise(state) {
    const concepts = state.extractedModel?.concepts;
    if (!concepts)
        return null;
    const conceptKeys = Object.keys(concepts);
    if (conceptKeys.length === 0)
        return null;
    const selected = await checkbox({
        message: chalk.cyan('Select concepts to revise:'),
        choices: conceptKeys.map((key) => ({
            name: capitalize(key) + (concepts[key]?.name ? ` (${concepts[key]?.name})` : ''),
            value: key
        }))
    });
    return selected[0] ?? null;
}
/**
 * Asks for revision details for a concept
 * @param conceptName - The name of the concept being revised
 * @param currentValue - Current value to show for reference
 * @returns Promise resolving to the revised information
 */
export async function askConceptRevision(conceptName, currentValue) {
    const prompt = currentValue
        ? chalk.cyan(`Tell me about ${conceptName} (current: "${currentValue}"). What should I change?`)
        : chalk.cyan(`Tell me about ${conceptName}:`);
    return await askOpenEnded(prompt);
}
/**
 * Shows a welcome message at the start of the interview
 * @param domainName - The domain being modeled
 */
export function showWelcome(domainName) {
    console.log('\n' + chalk.bold.cyan('╔════════════════════════════════════════════════════════════╗'));
    console.log(chalk.bold.cyan('║') + ' ' + chalk.white.bold('Domain Modeling Interview') + '                          ' + chalk.bold.cyan('║'));
    console.log(chalk.bold.cyan('╠════════════════════════════════════════════════════════════╣'));
    console.log(chalk.bold.cyan('║') + '  I\'ll help you understand and document the ' + chalk.white.bold(domainName) + ' domain');
    console.log(chalk.bold.cyan('║') + '  through a conversational interview.');
    console.log(chalk.bold.cyan('║'));
    console.log(chalk.bold.cyan('║') + '  We\'ll explore 6 universal concepts:');
    console.log(chalk.bold.cyan('║') + '    ' + chalk.gray('•') + ' Project  ' + chalk.gray('-') + '  The overarching work container');
    console.log(chalk.bold.cyan('║') + '    ' + chalk.gray('•') + ' Unit     ' + chalk.gray('-') + '  Atomic piece of work');
    console.log(chalk.bold.cyan('║') + '    ' + chalk.gray('•') + ' Phase    ' + chalk.gray('-') + '  Natural workflow stage');
    console.log(chalk.bold.cyan('║') + '    ' + chalk.gray('•') + ' Artifact ' + chalk.gray('-') + '  Persistent output');
    console.log(chalk.bold.cyan('║') + '    ' + chalk.gray('•') + ' Degradation' + chalk.gray('-') + ' What rots over time');
    console.log(chalk.bold.cyan('║') + '    ' + chalk.gray('•') + ' Verification' + chalk.gray('-') + ' How you know it\'s right');
    console.log(chalk.bold.cyan('╚════════════════════════════════════════════════════════════╝'));
    console.log('\n');
}
/**
 * Shows a farewell message when interview is complete
 */
export function showFarewell() {
    console.log('\n' + chalk.bold.green('✓ Interview complete!'));
    console.log(chalk.gray('Your domain model has been captured.') + '\n');
}
/**
 * Formats phase name for display
 */
function formatPhase(phase) {
    return phase
        .split('_')
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
}
/**
 * Capitalizes first letter of a string
 */
function capitalize(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}
// Re-export for convenience
export { input, confirm, checkbox };
//# sourceMappingURL=prompts.js.map
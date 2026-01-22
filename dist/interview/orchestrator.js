/**
 * Interview Orchestrator - Main interview loop coordination
 *
 * Coordinates the multi-phase interview flow from opening to confirmation.
 * Manages state transitions, concept extraction, and user interaction.
 */
import { createInitialState, addMessage, updatePhase, addContradiction, hasAllConcepts } from './state-manager.js';
import { askDomainName, askOpenEnded, askConfirm, showRunningSummary, showWelcome, showFarewell, askToRevise } from './prompts.js';
import { processResponse, generateFollowups, selectNextFollowup, getInterviewProgress } from './thread-follower.js';
import { checkNewContradictions, formatContradictionWarning } from '../extraction/contradiction-detector.js';
/**
 * Default configuration values
 */
const DEFAULT_CONFIG = {
    maxTurns: 50,
    showProgressEvery: 5,
    allowEarlyExit: true
};
/**
 * Interview Orchestrator - Main class for conducting domain modeling interviews
 */
export class InterviewOrchestrator {
    config;
    constructor(_projectDir, config = {}) {
        this.config = { ...DEFAULT_CONFIG, ...config };
    }
    /**
     * Runs the complete interview flow
     *
     * @param domainName - Optional domain name to start with
     * @returns Promise resolving to complete Domain Model IR
     */
    async run(domainName) {
        // Get domain name if not provided
        const finalDomainName = domainName || await this.getDomainName();
        // Create initial state
        let state = createInitialState(finalDomainName);
        // Show welcome message
        showWelcome(finalDomainName);
        // Enter interview loop
        state = await this.interviewLoop(state);
        // Show farewell
        showFarewell();
        // Convert partial IR to full IR
        return this.toFullIR(state);
    }
    /**
     * Main interview loop - handles phase transitions and user interaction
     *
     * @param state - Current conversation state
     * @returns Promise resolving to final conversation state
     */
    async interviewLoop(state) {
        let currentState = state;
        let turnCount = 0;
        while (currentState.phase !== 'complete' && turnCount < this.config.maxTurns) {
            turnCount++;
            // Show progress periodically
            if (turnCount % this.config.showProgressEvery === 0) {
                showRunningSummary(currentState);
            }
            // Route based on current phase
            switch (currentState.phase) {
                case 'opening':
                    currentState = await this.runOpeningPhase(currentState);
                    break;
                case 'exploring':
                    currentState = await this.runExploringPhase(currentState);
                    break;
                case 'probing':
                    currentState = await this.runProbingPhase(currentState);
                    break;
                case 'confirming':
                    currentState = await this.runConfirmingPhase(currentState);
                    break;
                default:
                    // Phase is 'complete' which should exit the loop
                    break;
            }
            // Check for contradictions after each turn
            currentState = await this.checkContradictions(currentState);
        }
        return currentState;
    }
    /**
     * Opening phase - Gets initial domain description
     *
     * @param state - Current conversation state
     * @returns Promise resolving to updated state
     */
    async runOpeningPhase(state) {
        const domainName = state.extractedModel.meta.domainName;
        // Ask opening question
        const response = await askOpenEnded(`Tell me about how you work in the ${domainName} domain. ` +
            'What are the main things you create or work on?');
        // Add user message to state
        let newState = addMessage(state, {
            role: 'user',
            content: response,
            timestamp: new Date()
        });
        // Process response (extracts concepts, advances phase)
        newState = await processResponse(newState, response);
        // Add assistant acknowledgment
        const acknowledgment = this.generateAcknowledgment(newState);
        newState = addMessage(newState, {
            role: 'assistant',
            content: acknowledgment,
            timestamp: new Date()
        });
        return newState;
    }
    /**
     * Exploring phase - Follow-up questions based on user responses
     *
     * @param state - Current conversation state
     * @returns Promise resolving to updated state
     */
    async runExploringPhase(state) {
        // Generate follow-up questions
        const followups = await generateFollowups(state);
        const selectedQuestion = selectNextFollowup(followups, state);
        // Ask the follow-up
        const response = await askOpenEnded(selectedQuestion);
        // Add user message
        let newState = addMessage(state, {
            role: 'user',
            content: response,
            timestamp: new Date()
        });
        // Process response
        newState = await processResponse(newState, response);
        // Add acknowledgment
        const acknowledgment = this.generateAcknowledgment(newState);
        newState = addMessage(newState, {
            role: 'assistant',
            content: acknowledgment,
            timestamp: new Date()
        });
        // Check if ready to move to confirming
        const progress = getInterviewProgress(newState);
        if (progress >= 66) {
            // Ask what to do next
            const action = await askToRevise(newState);
            if (action === 'confirm') {
                newState = updatePhase(newState, 'confirming');
            }
            else if (action === 'add') {
                // Stay in exploring, user will add more
            }
            else if (action === 'revise') {
                // Handle revision
                newState = await this.handleRevision(newState);
            }
        }
        return newState;
    }
    /**
     * Probing phase - Direct questions for missing concepts
     *
     * @param state - Current conversation state
     * @returns Promise resolving to updated state
     */
    async runProbingPhase(state) {
        const missingConcepts = this.getMissingConcepts(state);
        if (missingConcepts.length === 0) {
            // All concepts captured, move to confirming
            return updatePhase(state, 'confirming');
        }
        // Generate specific questions for missing concepts
        const conceptToProbe = missingConcepts[0];
        const probingQuestion = this.getProbingQuestion(conceptToProbe, state);
        const response = await askOpenEnded(probingQuestion);
        // Add user message
        let newState = addMessage(state, {
            role: 'user',
            content: response,
            timestamp: new Date()
        });
        // Process response
        newState = await processResponse(newState, response);
        // Add acknowledgment
        const acknowledgment = this.generateAcknowledgment(newState);
        newState = addMessage(newState, {
            role: 'assistant',
            content: acknowledgment,
            timestamp: new Date()
        });
        // Check if all concepts are now captured
        if (hasAllConcepts(newState)) {
            newState = updatePhase(newState, 'confirming');
        }
        return newState;
    }
    /**
     * Confirming phase - Shows extracted model and asks for confirmation
     *
     * @param state - Current conversation state
     * @returns Promise resolving to updated state
     */
    async runConfirmingPhase(state) {
        // Show full extracted model
        this.showExtractedModel(state);
        const confirmed = await askConfirm('Does this look correct? Type "yes" to confirm or "no" to revise.', true);
        if (confirmed) {
            // Transition to complete
            return updatePhase(state, 'complete');
        }
        else {
            // Handle revision
            const revisedState = await this.handleRevision(state);
            // If user is satisfied after revision, complete; otherwise continue exploring
            const stillRevising = await askConfirm('Do you want to make more changes?', false);
            if (!stillRevising) {
                return updatePhase(revisedState, 'complete');
            }
            return revisedState;
        }
    }
    /**
     * Checks for contradictions in the conversation
     *
     * @param state - Current conversation state
     * @returns Promise resolving to updated state with any contradictions added
     */
    async checkContradictions(state) {
        if (state.messages.length < 2) {
            return state;
        }
        // Get the last user message
        const lastMessage = state.messages[state.messages.length - 1];
        if (lastMessage.role !== 'user') {
            return state;
        }
        try {
            const newContradictions = await checkNewContradictions(lastMessage.content, state);
            let newState = state;
            for (const contradiction of newContradictions) {
                console.log('\n' + formatContradictionWarning(contradiction));
                newState = addContradiction(newState, contradiction);
            }
            return newState;
        }
        catch (error) {
            // Don't fail interview on contradiction detection errors
            console.warn('Contradiction check failed:', error);
            return state;
        }
    }
    /**
     * Handles user revision of concepts
     *
     * @param state - Current conversation state
     * @returns Promise resolving to updated state
     */
    async handleRevision(state) {
        const concepts = state.extractedModel.concepts;
        const conceptNames = Object.keys(concepts);
        if (conceptNames.length === 0) {
            console.log('No concepts to revise yet.');
            return state;
        }
        // Ask what to revise
        const revisionInput = await askOpenEnded('What would you like to revise? You can mention a specific concept or provide additional information.');
        // Add as a user message
        let newState = addMessage(state, {
            role: 'user',
            content: revisionInput,
            timestamp: new Date()
        });
        // Process the revision
        newState = await processResponse(newState, revisionInput);
        return newState;
    }
    /**
     * Generates an acknowledgment based on what was extracted
     *
     * @param state - Current conversation state
     * @returns Acknowledgment message
     */
    generateAcknowledgment(state) {
        const concepts = state.extractedModel.concepts;
        const newCount = Object.keys(concepts).length;
        if (newCount === 0) {
            return "Thanks for that context. Let's explore this domain further.";
        }
        if (newCount <= 2) {
            return `Got it. I'm starting to understand the ${state.extractedModel.meta.domainName} domain. Let's dig deeper.`;
        }
        if (newCount <= 4) {
            return `Excellent. I've identified several key concepts in the ${state.extractedModel.meta.domainName} domain. Let's explore a few more areas.`;
        }
        return 'Great! I have a good picture of this domain. Let me ask about a few specific aspects to round out the model.';
    }
    /**
     * Shows the full extracted model to the user
     *
     * @param state - Current conversation state
     */
    showExtractedModel(state) {
        console.log('\n' + '='.repeat(60));
        console.log(`  EXTRACTED DOMAIN MODEL: ${state.extractedModel.meta.domainName}`);
        console.log('='.repeat(60) + '\n');
        const concepts = state.extractedModel.concepts;
        const conceptOrder = [
            'project',
            'unit',
            'phase',
            'artifact',
            'degradation',
            'verification'
        ];
        for (const key of conceptOrder) {
            const concept = concepts[key];
            if (concept) {
                this.showConcept(key, concept);
            }
        }
        console.log('='.repeat(60) + '\n');
    }
    /**
     * Shows a single concept
     *
     * @param conceptName - Name of the concept
     * @param concept - The concept data
     */
    showConcept(conceptName, concept) {
        console.log(`\n${conceptName.toUpperCase()}:`);
        console.log(`  Name: ${concept.name}`);
        if (concept.synonyms && concept.synonyms.length > 0) {
            console.log(`  Also known as: ${concept.synonyms.join(', ')}`);
        }
        if (concept.description) {
            console.log(`  Description: ${concept.description}`);
        }
        // Show concept-specific fields
        if ('completionCriteria' in concept && concept.completionCriteria) {
            console.log(`  Completion criteria: ${concept.completionCriteria.join(', ')}`);
        }
        if ('ordering' in concept && concept.ordering) {
            console.log(`  Order: ${concept.ordering.join(' → ')}`);
        }
        if ('formats' in concept && concept.formats) {
            console.log(`  Formats: ${concept.formats.join(', ')}`);
        }
        if ('sources' in concept && concept.sources) {
            console.log(`  Sources: ${concept.sources.join(', ')}`);
        }
        if ('methods' in concept && concept.methods) {
            console.log(`  Methods: ${concept.methods.join(', ')}`);
        }
    }
    /**
     * Gets the domain name from user
     *
     * @returns Promise resolving to domain name
     */
    async getDomainName() {
        return await askDomainName();
    }
    /**
     * Gets a probing question for a specific missing concept
     *
     * @param conceptName - Name of the missing concept
     * @param state - Current conversation state
     * @returns Probing question string
     */
    getProbingQuestion(conceptName, state) {
        const domain = state.extractedModel.meta.domainName;
        const probingQuestions = {
            project: `What do you call the overarching work container in ${domain}? Is it a project, repository, portfolio, or something else?`,
            unit: `What is the smallest atomic piece of work you track in ${domain}? How do you know when it's complete?`,
            phase: `What are the natural stages or phases that work goes through in ${domain}? Does the work flow from one to another?`,
            artifact: `What tangible outputs or artifacts does your work produce in ${domain}? What formats do they take?`,
            degradation: `How does work deteriorate or go stale over time in ${domain}? What warning signs do you look for?`,
            verification: `How do you know when work is truly complete and correct in ${domain}? What verification methods do you use?`
        };
        return probingQuestions[conceptName] ?? `Tell me more about ${conceptName} in the ${domain} domain.`;
    }
    /**
     * Gets missing concept names from the state
     *
     * @param state - Current conversation state
     * @returns Array of missing concept names
     */
    getMissingConcepts(state) {
        const allConcepts = ['project', 'unit', 'phase', 'artifact', 'degradation', 'verification'];
        const extracted = state.extractedModel.concepts;
        return allConcepts.filter((c) => !extracted[c]);
    }
    /**
     * Converts a conversation state to a full Domain Model IR
     *
     * @param state - Conversation state to convert
     * @returns Full Domain Model IR
     */
    toFullIR(state) {
        // Ensure all concepts have at least default values
        const concepts = {
            project: state.extractedModel.concepts.project || { name: 'Project', synonyms: ['project'] },
            unit: state.extractedModel.concepts.unit || { name: 'Unit', synonyms: ['unit', 'item'] },
            phase: state.extractedModel.concepts.phase || { name: 'Phase', synonyms: ['phase', 'stage'] },
            artifact: state.extractedModel.concepts.artifact || { name: 'Artifact', synonyms: ['artifact', 'output'] },
            degradation: state.extractedModel.concepts.degradation || { name: 'Degradation', synonyms: ['degradation', 'decay'] },
            verification: state.extractedModel.concepts.verification || { name: 'Verification', synonyms: ['verification', 'check', 'test'] }
        };
        // Extract examples from conversation
        const examples = state.messages
            .filter((m) => m.role === 'user')
            .map((m) => m.content)
            .slice(0, 5); // Keep first 5 user responses as examples
        return {
            meta: state.extractedModel.meta,
            concepts,
            examples
        };
    }
}
/**
 * Factory function to create and run an interview
 *
 * @param projectDir - Project directory path
 * @param domainName - Optional domain name
 * @param config - Optional orchestrator configuration
 * @returns Promise resolving to complete Domain Model IR
 */
export async function runInterview(projectDir, domainName, config) {
    const orchestrator = new InterviewOrchestrator(projectDir, config);
    return orchestrator.run(domainName);
}
//# sourceMappingURL=orchestrator.js.map
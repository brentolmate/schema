/**
 * LLM client wrapper for concept extraction and analysis
 * Provides structured API interaction with Anthropic Claude
 */

import Anthropic from '@anthropic-ai/sdk';
import type {
  Message,
  UniversalConcept,
  PartialDomainModelIR,
  Contradiction,
  BaseUniversalConcept
} from '../interview/types.js';

/**
 * Analysis result from LLM response analysis
 */
export interface AnalysisResult {
  conceptsFound: ConceptHint[];
  suggestedFollowups: string[];
  contradictions: Contradiction[];
  confidence: number;
}

/**
 * Hint about a concept mentioned in the conversation
 */
export interface ConceptHint {
  concept: 'project' | 'unit' | 'phase' | 'artifact' | 'degradation' | 'verification';
  name: string;
  synonyms: string[];
  context: string;
  confidence: number;
}

/**
 * Configuration for LLM client
 */
export interface LLMClientConfig {
  apiKey?: string;
  model?: string;
  maxTokens?: number;
  temperature?: number;
}

/**
 * Default model for LLM operations
 */
const DEFAULT_MODEL = 'claude-3-5-sonnet-20241022';

/**
 * LLM Client for interview analysis
 */
export class LLMClient {
  private client: Anthropic;
  private model: string;
  private maxTokens: number;
  private temperature: number;

  constructor(config: LLMClientConfig = {}) {
    const apiKey = config.apiKey ?? process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      throw new Error(
        'ANTHROPIC_API_KEY environment variable must be set or provided via config'
      );
    }

    this.client = new Anthropic({ apiKey });
    this.model = config.model ?? DEFAULT_MODEL;
    this.maxTokens = config.maxTokens ?? 4096;
    this.temperature = config.temperature ?? 0.3;
  }

  /**
   * Analyzes conversation messages for concepts, follow-ups, and contradictions
   * @param messages - Conversation history
   * @param prompt - Additional context for analysis
   * @returns Analysis result with concepts, follow-ups, and contradictions
   */
  async analyze(messages: Message[], prompt?: string): Promise<AnalysisResult> {
    const systemPrompt = this.buildAnalysisSystemPrompt();

    const conversationContext = this.formatMessagesForAnalysis(messages);

    const userPrompt = prompt
      ? `${prompt}\n\nConversation:\n${conversationContext}`
      : conversationContext;

    try {
      const response = await this.client.messages.create({
        model: this.model,
        max_tokens: this.maxTokens,
        temperature: this.temperature,
        system: systemPrompt,
        messages: [
          {
            role: 'user',
            content: userPrompt
          }
        ]
      });

      return this.parseAnalysisResponse(response);
    } catch (error) {
      if (error instanceof Error) {
        throw new Error(`LLM analysis failed: ${error.message}`);
      }
      throw new Error('LLM analysis failed with unknown error');
    }
  }

  /**
   * Extracts domain concepts from user text
   * @param text - User's response text
   * @param previousConcepts - Previously extracted concepts for context
   * @returns Partial domain model IR with extracted concepts
   */
  async extractConcepts(
    text: string,
    previousConcepts: PartialDomainModelIR
  ): Promise<PartialDomainModelIR> {
    const systemPrompt = this.buildExtractionSystemPrompt(previousConcepts);

    try {
      const response = await this.client.messages.create({
        model: this.model,
        max_tokens: this.maxTokens,
        temperature: this.temperature,
        system: systemPrompt,
        messages: [
          {
            role: 'user',
            content: text
          }
        ]
      });

      return {
        ...previousConcepts,
        ...this.parseExtractionResponse(response)
      };
    } catch (error) {
      if (error instanceof Error) {
        throw new Error(`Concept extraction failed: ${error.message}`);
      }
      throw new Error('Concept extraction failed with unknown error');
    }
  }

  /**
   * Detects contradictions in conversation history
   * @param messages - Conversation history to analyze
   * @returns Array of detected contradictions
   */
  async detectContradictions(messages: Message[]): Promise<Contradiction[]> {
    if (messages.length < 2) {
      return [];
    }

    const systemPrompt = `You are a contradiction detection assistant. Analyze the conversation for contradictions between statements.

Contradiction types:
- direct: Explicitly says the opposite of an earlier statement
- implicit: Implies something that contradicts an earlier implication
- terminology: Uses a term differently than previously defined

Return ONLY a JSON array of contradictions. Format:
[
  {
    "type": "direct|implicit|terminology",
    "earlierStatement": "exact quote or paraphrase",
    "newerStatement": "exact quote or paraphrase",
    "concept": "optional concept name if applicable"
  }
]`;

    const conversationText = this.formatMessagesForAnalysis(messages);

    try {
      const response = await this.client.messages.create({
        model: this.model,
        max_tokens: 2048,
        temperature: 0.2,
        system: systemPrompt,
        messages: [
          {
            role: 'user',
            content: `Analyze this conversation for contradictions:\n\n${conversationText}`
          }
        ]
      });

      return this.parseContradictionResponse(response);
    } catch (error) {
      // Don't fail interview on contradiction detection errors
      console.warn('Contradiction detection failed:', error);
      return [];
    }
  }

  /**
   * Generates follow-up questions based on conversation state
   * @param messages - Conversation history
   * @param extractedConcepts - Concepts already extracted
   * @returns Array of suggested follow-up questions
   */
  async generateFollowups(
    messages: Message[],
    extractedConcepts: PartialDomainModelIR
  ): Promise<string[]> {
    const systemPrompt = this.buildFollowupSystemPrompt(extractedConcepts);

    const conversationText = this.formatMessagesForAnalysis(messages);

    try {
      const response = await this.client.messages.create({
        model: this.model,
        max_tokens: 2048,
        temperature: 0.5,
        system: systemPrompt,
        messages: [
          {
            role: 'user',
            content: `Generate 3-5 follow-up questions based on:\n\n${conversationText}`
          }
        ]
      });

      return this.parseFollowupResponse(response);
    } catch (error) {
      // Return generic follow-ups on error
      console.warn('Follow-up generation failed, using defaults');
      return this.getDefaultFollowups(extractedConcepts);
    }
  }

  /**
   * Builds system prompt for analysis
   */
  private buildAnalysisSystemPrompt(): string {
    return `You are a domain modeling assistant. Analyze conversation to identify:

1. Universal concepts mentioned (project, unit, phase, artifact, degradation, verification)
2. Suggested follow-up questions to deepen understanding
3. Contradictions between statements

Return ONLY valid JSON in this exact format:
{
  "conceptsFound": [
    {
      "concept": "project|unit|phase|artifact|degradation|verification",
      "name": "domain-specific term",
      "synonyms": ["alt1", "alt2"],
      "context": "brief explanation from user's words",
      "confidence": 0.0-1.0
    }
  ],
  "suggestedFollowups": [
    "Open-ended question 1",
    "Open-ended question 2"
  ],
  "contradictions": [
    {
      "type": "direct|implicit|terminology",
      "earlierStatement": "what was said before",
      "newerStatement": "what was said now",
      "concept": "optional concept name"
    }
  ],
  "confidence": 0.0-1.0
}`;
  }

  /**
   * Builds system prompt for concept extraction
   */
  private buildExtractionSystemPrompt(previousConcepts: PartialDomainModelIR): string {
    const previousContext = previousConcepts?.concepts
      ? `\nPreviously extracted concepts:\n${JSON.stringify(previousConcepts.concepts, null, 2)}`
      : '';

    return `You are a domain modeling assistant. Extract the 6 universal concepts from the user's text.

Universal concepts to identify:
- project: The overarching work container (e.g., novel, software, campaign)
- unit: Atomic piece of work (e.g., scene, function, email)
- phase: Natural workflow stage (e.g., drafting, coding, design)
- artifact: Persistent output (e.g., manuscript, code, design file)
- degradation: What rots over time (e.g., plot holes, tech debt, creative fatigue)
- verification: How you know it's right (e.g., beta readers, tests, client approval)

${previousContext}

Return ONLY valid JSON in this format:
{
  "concepts": {
    "project": {
      "name": "term used",
      "synonyms": ["alt terms"],
      "description": "brief description"
    },
    ... (include all concepts found, omit those not found)
  }
}`;
  }

  /**
   * Builds system prompt for follow-up generation
   */
  private buildFollowupSystemPrompt(extractedConcepts: PartialDomainModelIR): string {
    const missingConcepts = this.getMissingConcepts(extractedConcepts);

    const missingHint =
      missingConcepts.length > 0
        ? `\n\nPriority: Explore these missing concepts: ${missingConcepts.join(', ')}`
        : '\n\nPriority: Probe deeper into "degradation" and "verification" (tricky concepts).';

    return `You are a thoughtful domain modeling interviewer. Generate follow-up questions.

Guidelines:
- Use open-ended phrasing: "Tell me more about...", "How do you think about...", "Walk me through..."
- Avoid yes/no questions
- Be conversational, not interrogational
- Follow interesting branches the user mentioned
${missingHint}

Return ONLY a JSON array of 3-5 questions:
["question1", "question2", ...]`;
  }

  /**
   * Formats messages for LLM analysis
   */
  private formatMessagesForAnalysis(messages: Message[]): string {
    return messages
      .map((m) => {
        const timestamp = m.timestamp.toISOString();
        return `[${timestamp}] ${m.role}: ${m.content}`;
      })
      .join('\n\n');
  }

  /**
   * Parses LLM response into AnalysisResult
   */
  private parseAnalysisResponse(response: Anthropic.Messages.Message): AnalysisResult {
    const content = response.content[0];
    if (content.type !== 'text') {
      throw new Error('Unexpected response type from LLM');
    }

    const jsonMatch = content.text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('Could not extract JSON from LLM response');
    }

    try {
      const parsed = JSON.parse(jsonMatch[0]);
      return {
        conceptsFound: parsed.conceptsFound ?? [],
        suggestedFollowups: parsed.suggestedFollowups ?? [],
        contradictions: parsed.contradictions ?? [],
        confidence: parsed.confidence ?? 0.5
      };
    } catch {
      throw new Error('Failed to parse LLM JSON response');
    }
  }

  /**
   * Parses LLM response into PartialDomainModelIR
   */
  private parseExtractionResponse(response: Anthropic.Messages.Message): Partial<PartialDomainModelIR> {
    const content = response.content[0];
    if (content.type !== 'text') {
      return {};
    }

    const jsonMatch = content.text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return {};
    }

    try {
      const parsed = JSON.parse(jsonMatch[0]);
      return parsed.concepts ? { concepts: parsed.concepts } : {};
    } catch {
      return {};
    }
  }

  /**
   * Parses LLM response into Contradiction[]
   */
  private parseContradictionResponse(response: Anthropic.Messages.Message): Contradiction[] {
    const content = response.content[0];
    if (content.type !== 'text') {
      return [];
    }

    const jsonMatch = content.text.match(/\[[\s\S]*\]/);
    if (!jsonMatch) {
      return [];
    }

    try {
      return JSON.parse(jsonMatch[0]);
    } catch {
      return [];
    }
  }

  /**
   * Parses LLM response into follow-up questions array
   */
  private parseFollowupResponse(response: Anthropic.Messages.Message): string[] {
    const content = response.content[0];
    if (content.type !== 'text') {
      return [];
    }

    const jsonMatch = content.text.match(/\[[\s\S]*\]/);
    if (!jsonMatch) {
      return [];
    }

    try {
      const parsed = JSON.parse(jsonMatch[0]);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  /**
   * Gets missing concepts from extracted model
   */
  private getMissingConcepts(extracted: PartialDomainModelIR): string[] {
    const allConcepts = ['project', 'unit', 'phase', 'artifact', 'degradation', 'verification'];
    const extractedKeys = Object.keys(extracted?.concepts ?? {});

    return allConcepts.filter((c) => !extractedKeys.includes(c));
  }

  /**
   * Returns default follow-up questions when LLM fails
   */
  private getDefaultFollowups(extracted: PartialDomainModelIR): string[] {
    const missing = this.getMissingConcepts(extracted);

    const defaultQuestions: string[] = [];

    if (missing.includes('project')) {
      defaultQuestions.push('Tell me about how you organize your work at the highest level.');
    }
    if (missing.includes('unit')) {
      defaultQuestions.push('What is the smallest piece of work you would track separately?');
    }
    if (missing.includes('phase')) {
      defaultQuestions.push('Walk me through the natural stages your work goes through.');
    }
    if (missing.includes('artifact')) {
      defaultQuestions.push('What tangible outputs do you produce from your work?');
    }
    if (missing.includes('degradation')) {
      defaultQuestions.push('How do you know when work is starting to go stale or deteriorate?');
    }
    if (missing.includes('verification')) {
      defaultQuestions.push('How do you know when a piece of work is truly complete and correct?');
    }

    // Fill with generic if needed
    while (defaultQuestions.length < 3) {
      defaultQuestions.push('Tell me more about how you think about this domain.');
    }

    return defaultQuestions.slice(0, 5);
  }
}

/**
 * Creates a default LLM client instance
 */
export function createLLMClient(config?: LLMClientConfig): LLMClient {
  return new LLMClient(config);
}

/**
 * Analyzes conversation using default client
 */
export async function analyzeConversation(
  messages: Message[],
  prompt?: string
): Promise<AnalysisResult> {
  const client = createLLMClient();
  return client.analyze(messages, prompt);
}

/**
 * Extracts concepts from text using default client
 */
export async function extractConceptsFromText(
  text: string,
  previousConcepts: PartialDomainModelIR = {
    meta: { domainName: '', generatedAt: new Date(), schemaVersion: '1.0.0' },
    examples: [],
    concepts: {}
  }
): Promise<PartialDomainModelIR> {
  const client = createLLMClient();
  return client.extractConcepts(text, previousConcepts);
}

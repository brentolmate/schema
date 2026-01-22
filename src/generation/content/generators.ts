/**
 * LLM-based content generators for domain-specific methodology content
 *
 * Uses existing LLMClient to generate verification criteria, agent prompts,
 * and degradation modeling using domain vocabulary from the Domain Model IR.
 */

import type { DomainModelIR } from '../../interview/types.js';
import { LLMClient } from '../../extraction/llm-client.js';
import type {
  VerificationCriteriaRaw,
  AgentContentRaw,
  DegradationContentRaw
} from './prompts.js';

/**
 * Re-export prompt types for generator use
 */
export type {
  VerificationCriteriaRaw,
  AgentContentRaw,
  DegradationContentRaw
};

/**
 * Phase names for agent content generation
 */
export type PhaseName =
  | 'opening'
  | 'exploring'
  | 'probing'
  | 'confirming'
  | 'complete';

/**
 * Generated agent content structure
 */
export interface AgentContent {
  role: string;
  focus: string[];
  workflow: string[];
  verificationInstructions: string[];
}

/**
 * Generated degradation content structure
 */
export interface DegradationContent {
  indicators: string[];
  prevention: string[];
  remediation: string[];
}

/**
 * Content generation options
 */
export interface ContentGenerationOptions {
  llmClient?: LLMClient;
}

/**
 * Generates verification criteria using domain vocabulary
 *
 * @param ir - Domain Model IR with extracted concepts
 * @param client - LLM client instance (optional, uses default if not provided)
 * @returns Array of formatted verification criteria strings
 */
export async function generateVerificationCriteria(
  ir: DomainModelIR,
  client?: LLMClient
): Promise<string[]> {
  // Lazy import prompts to avoid circular dependencies
  const { buildVerificationPrompt } = await import('./prompts.js');

  const prompt = buildVerificationPrompt(ir);
  const llmClient = client ?? new LLMClient();

  try {
    const response = await llmClient['client'].messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 2048,
      temperature: prompt.temperature,
      system: prompt.systemPrompt,
      messages: [
        {
          role: 'user',
          content: `Generate 5-7 verification criteria for ${ir.meta.domainName} methodology.`
        }
      ]
    });

    const content = response.content[0];
    if (content.type !== 'text') {
      throw new Error('Unexpected response type from LLM');
    }

    // Extract JSON using regex
    const jsonMatch = content.text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('Could not extract JSON from LLM response');
    }

    const parsed = JSON.parse(jsonMatch[0]) as VerificationCriteriaRaw;

    if (!parsed.criteria || !Array.isArray(parsed.criteria)) {
      throw new Error('Invalid response structure: missing criteria array');
    }

    // Map to string array format
    return parsed.criteria.map(
      (c) => `**${c.aspect}**: ${c.check}${c.indicator ? ` (indicator: ${c.indicator})` : ''}`
    );
  } catch (error) {
    console.warn('LLM verification criteria generation failed, using fallback:', error);

    // Fallback using domain vocabulary from IR
    const { unit, verification } = ir.concepts;
    const unitName = unit.name || 'unit';
    const verificationName = verification.name || 'verification';

    return [
      `**${unitName} completeness**: All required elements of the ${unitName} are present`,
      `**${unitName} correctness**: The ${unitName} meets the functional requirements`,
      `**${verificationName} review**: The ${unitName} has been reviewed for quality`,
      `**${verificationName} testing**: The ${unitName} has been tested where applicable`,
      `**${unitName} documentation**: Changes to the ${unitName} are documented`,
      `**${verificationName} approval**: The ${unitName} has received necessary approval`
    ];
  }
}

/**
 * Generates agent content for a specific phase
 *
 * @param ir - Domain Model IR with extracted concepts
 * @param phaseName - Phase to generate agent content for
 * @param client - LLM client instance (optional, uses default if not provided)
 * @returns Agent content with role, focus, workflow, and verification instructions
 */
export async function generateAgentContent(
  ir: DomainModelIR,
  phaseName: PhaseName,
  client?: LLMClient
): Promise<AgentContent> {
  // Lazy import prompts to avoid circular dependencies
  const { buildAgentPrompt } = await import('./prompts.js');

  const prompt = buildAgentPrompt(ir, phaseName);
  const llmClient = client ?? new LLMClient();

  try {
    const response = await llmClient['client'].messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 2048,
      temperature: prompt.temperature,
      system: prompt.systemPrompt,
      messages: [
        {
          role: 'user',
          content: `Generate agent instructions for the "${phaseName}" phase in ${ir.meta.domainName} methodology.`
        }
      ]
    });

    const content = response.content[0];
    if (content.type !== 'text') {
      throw new Error('Unexpected response type from LLM');
    }

    // Extract JSON using regex
    const jsonMatch = content.text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('Could not extract JSON from LLM response');
    }

    const parsed = JSON.parse(jsonMatch[0]) as AgentContentRaw;

    // Validate structure and return
    return {
      role: parsed.role || `Agent for ${phaseName} phase`,
      focus: Array.isArray(parsed.focus) ? parsed.focus : [],
      workflow: Array.isArray(parsed.workflow) ? parsed.workflow : [],
      verificationInstructions: Array.isArray(parsed.verificationInstructions)
        ? parsed.verificationInstructions
        : []
    };
  } catch (error) {
    console.warn(`LLM agent content generation failed for phase "${phaseName}", using fallback:`, error);

    // Fallback using domain vocabulary from IR
    const { phase, project } = ir.concepts;
    const phaseNameTerm = phase.name || 'phase';
    const projectName = project.name || 'project';

    return {
      role: `Guide the user through the ${phaseName} phase of the ${projectName} methodology`,
      focus: [
        `Understand the user's ${phaseNameTerm} workflow`,
        `Extract ${phaseNameTerm}-specific vocabulary`,
        `Identify patterns in how the user approaches ${phaseNameTerm} work`
      ],
      workflow: [
        `Ask open-ended questions about ${phaseNameTerm} practices`,
        `Follow interesting threads in the user's responses`,
        `Probe for edge cases and contradictions`
      ],
      verificationInstructions: [
        `Confirm understanding of ${phaseNameTerm} concepts`,
        `Validate extracted concepts make sense in domain context`,
        `Check for contradictions with previously stated information`
      ]
    };
  }
}

/**
 * Generates degradation modeling content
 *
 * @param ir - Domain Model IR with extracted concepts
 * @param client - LLM client instance (optional, uses default if not provided)
 * @returns Degradation content with indicators, prevention, and remediation
 */
export async function generateDegradationContent(
  ir: DomainModelIR,
  client?: LLMClient
): Promise<DegradationContent> {
  // Lazy import prompts to avoid circular dependencies
  const { buildDegradationPrompt } = await import('./prompts.js');

  const prompt = buildDegradationPrompt(ir);
  const llmClient = client ?? new LLMClient();

  try {
    const response = await llmClient['client'].messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 2048,
      temperature: prompt.temperature,
      system: prompt.systemPrompt,
      messages: [
        {
          role: 'user',
          content: `Generate degradation modeling for ${ir.meta.domainName} methodology.`
        }
      ]
    });

    const content = response.content[0];
    if (content.type !== 'text') {
      throw new Error('Unexpected response type from LLM');
    }

    // Extract JSON using regex
    const jsonMatch = content.text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('Could not extract JSON from LLM response');
    }

    const parsed = JSON.parse(jsonMatch[0]) as DegradationContentRaw;

    // Validate structure and return
    return {
      indicators: Array.isArray(parsed.indicators) ? parsed.indicators : [],
      prevention: Array.isArray(parsed.prevention) ? parsed.prevention : [],
      remediation: Array.isArray(parsed.remediation) ? parsed.remediation : []
    };
  } catch (error) {
    console.warn('LLM degradation content generation failed, using fallback:', error);

    // Fallback using domain vocabulary from IR
    const { degradation, unit } = ir.concepts;
    const degradationName = degradation.name || 'degradation';
    const unitName = unit.name || 'unit';
    const sources = degradation.sources?.join(', ') || 'time and complexity';

    return {
      indicators: [
        `${unitName} becomes difficult to understand or modify`,
        `${unitName} produces unexpected results`,
        `Increased effort required to work with the ${unitName}`,
        `User confidence in the ${unitName} decreases`
      ],
      prevention: [
        `Regular review and maintenance of ${unitName}s`,
        `Clear documentation of ${unitName} decisions`,
        `Automated checks for ${unitName} quality`,
        `Addressing ${degradationName} sources: ${sources}`
      ],
      remediation: [
        `Conduct thorough review of affected ${unitName}`,
        `Refactor to simplify complex ${unitName} structure`,
        `Add or update documentation for the ${unitName}`,
        `Establish practices to prevent future ${degradationName}`
      ]
    };
  }
}

/**
 * Generates all content types in parallel
 *
 * @param ir - Domain Model IR with extracted concepts
 * @param client - LLM client instance (optional, uses default if not provided)
 * @returns Object containing all generated content
 */
export async function generateAllContent(
  ir: DomainModelIR,
  client?: LLMClient
): Promise<{
  verificationCriteria: string[];
  agentContent: Record<string, AgentContent>;
  degradationContent: DegradationContent;
}> {
  const llmClient = client ?? new LLMClient();

  // All phase names for agent content generation
  const phases: PhaseName[] = ['opening', 'exploring', 'probing', 'confirming', 'complete'];

  // Generate verification criteria and degradation content in parallel
  const [verificationCriteria, degradationContent] = await Promise.all([
    generateVerificationCriteria(ir, llmClient),
    generateDegradationContent(ir, llmClient)
  ]);

  // Generate agent content for all phases in parallel
  const agentPromises = phases.map((phase) =>
    generateAgentContent(ir, phase, llmClient).then((content) => ({ phase, content }))
  );

  const agentResults = await Promise.all(agentPromises);

  // Convert to record keyed by phase name
  const agentContent: Record<string, AgentContent> = {};
  for (const { phase, content } of agentResults) {
    agentContent[phase] = content;
  }

  return {
    verificationCriteria,
    agentContent,
    degradationContent
  };
}

/**
 * Prompt templates for domain-specific content generation
 *
 * Builds structured prompts that inject domain vocabulary from the
 * Domain Model IR to generate verification criteria, agent prompts,
 * and degradation modeling.
 */

import type { DomainModelIR, UniversalConcepts } from '../../interview/types.js';

/**
 * Prompt template structure
 */
export interface PromptTemplate {
  systemPrompt: string;
  outputSchema: Record<string, unknown>;
  temperature: number;
}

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
 * Raw verification criteria from LLM
 */
export interface VerificationCriteriaRaw {
  criteria: Array<{
    aspect: string;
    check: string;
    indicator?: string;
  }>;
}

/**
 * Raw agent content from LLM
 */
export interface AgentContentRaw {
  role: string;
  focus: string[];
  workflow: string[];
  verificationInstructions: string[];
}

/**
 * Raw degradation content from LLM
 */
export interface DegradationContentRaw {
  indicators: string[];
  prevention: string[];
  remediation: string[];
}

/**
 * Builds verification criteria prompt
 *
 * Generates a prompt requesting 5-7 specific, actionable verification criteria
 * using the domain's vocabulary from the verification and unit concepts.
 */
export function buildVerificationPrompt(ir: DomainModelIR): PromptTemplate {
  const { concepts } = ir;
  const domainName = ir.meta.domainName;
  const { verification, unit, project } = concepts;

  const projectNames = [project.name, ...project.synonyms].filter(Boolean).join(', ');
  const unitNames = [unit.name, ...unit.synonyms].filter(Boolean).join(', ');
  const verificationNames = [verification.name, ...verification.synonyms].filter(Boolean).join(', ');

  const systemPrompt = `You are a domain methodology expert specializing in ${domainName}.

Generate 5-7 specific, actionable verification criteria for completing work in this domain.

Domain vocabulary to use:
- Project/Work container: ${projectNames}
- Unit of work: ${unitNames}
- Verification: ${verificationNames}

${verification.description ? `Verification concept: ${verification.description}` : ''}

${unit.completionCriteria?.length ? `Unit completion criteria: ${unit.completionCriteria.join(', ')}` : ''}

Return ONLY valid JSON in this exact format:
{
  "criteria": [
    {
      "aspect": "name of the aspect being verified",
      "check": "specific actionable check using domain vocabulary",
      "indicator": "how to tell if the check passes (optional)"
    }
  ]
}`;

  return {
    systemPrompt,
    outputSchema: {
      criteria: 'array of {aspect, check, indicator?}'
    },
    temperature: 0.4
  };
}

/**
 * Builds agent content prompt for a specific phase
 *
 * Generates prompts for phase-specific agents including role description,
 * focus areas, workflow steps, and verification instructions.
 */
export function buildAgentPrompt(ir: DomainModelIR, phaseName: PhaseName): PromptTemplate {
  const { concepts } = ir;
  const domainName = ir.meta.domainName;
  const { project, unit, phase, artifact, degradation, verification } = concepts;

  const projectNames = [project.name, ...project.synonyms].filter(Boolean).join(', ');
  const unitNames = [unit.name, ...unit.synonyms].filter(Boolean).join(', ');
  const phaseNames = [phase.name, ...phase.synonyms].filter(Boolean).join(', ');
  const artifactNames = [artifact.name, ...artifact.synonyms].filter(Boolean).join(', ');
  const degradationNames = [degradation.name, ...degradation.synonyms].filter(Boolean).join(', ');
  const verificationNames = [verification.name, ...verification.synonyms].filter(Boolean).join(', ');

  const phaseDescriptions: Record<PhaseName, string> = {
    opening: 'Opening the interview, establishing rapport, and understanding the domain at a high level',
    exploring: 'Exploring the domain vocabulary and concepts in depth, following interesting threads',
    probing: 'Probing deeper into edge cases, contradictions, and subtle aspects of the methodology',
    confirming: 'Confirming understanding, validating extracted concepts, and checking for contradictions',
    complete: 'Finalizing the domain model and preparing for methodology generation'
  };

  const systemPrompt = `You are a domain methodology expert specializing in ${domainName}.

Generate agent instructions for the "${phaseName}" interview phase: ${phaseDescriptions[phaseName]}.

Domain vocabulary to use throughout:
- Project/Work container: ${projectNames}
- Unit of work: ${unitNames}
- Phase/Stage: ${phaseNames}
- Artifact/Output: ${artifactNames}
- Degradation: ${degradationNames}
- Verification: ${verificationNames}

${phase.ordering?.length ? `Typical phase ordering: ${phase.ordering.join(' → ')}` : ''}

Return ONLY valid JSON in this exact format:
{
  "role": "brief role description for the agent in this phase",
  "focus": [
    "primary focus area 1 using domain vocabulary",
    "primary focus area 2 using domain vocabulary"
  ],
  "workflow": [
    "step 1 the agent should take",
    "step 2 the agent should take"
  ],
  "verificationInstructions": [
    "how to verify success in this phase",
    "specific signals to look for"
  ]
}`;

  return {
    systemPrompt,
    outputSchema: {
      role: 'string',
      focus: 'array of strings',
      workflow: 'array of strings',
      verificationInstructions: 'array of strings'
    },
    temperature: 0.5
  };
}

/**
 * Builds degradation modeling prompt
 *
 * Generates prompts for understanding how work degrades over time,
 * including indicators, prevention strategies, and remediation approaches.
 */
export function buildDegradationPrompt(ir: DomainModelIR): PromptTemplate {
  const { concepts } = ir;
  const domainName = ir.meta.domainName;
  const { degradation, unit, artifact } = concepts;

  const degradationNames = [degradation.name, ...degradation.synonyms].filter(Boolean).join(', ');
  const unitNames = [unit.name, ...unit.synonyms].filter(Boolean).join(', ');
  const artifactNames = [artifact.name, ...artifact.synonyms].filter(Boolean).join(', ');

  const sourcesList = degradation.sources?.length
    ? degradation.sources.join(', ')
    : 'time, complexity, lack of maintenance';

  const systemPrompt = `You are a domain methodology expert specializing in ${domainName}.

Generate degradation modeling content for this domain.

Domain vocabulary:
- Degradation type: ${degradationNames}
- Unit of work: ${unitNames}
- Artifact/Output: ${artifactNames}

Primary sources of degradation: ${sourcesList}

${degradation.description ? `Degradation concept: ${degradation.description}` : ''}

Return ONLY valid JSON in this exact format:
{
  "indicators": [
    "specific sign that ${unit.name} is degrading, using domain vocabulary",
    "another indicator..."
  ],
  "prevention": [
    "strategy to prevent ${degradation.name} in ${unit.name}",
    "another prevention strategy..."
  ],
  "remediation": [
    "approach to fix ${unit.name} that has experienced ${degradation.name}",
    "another remediation approach..."
  ]
}`;

  return {
    systemPrompt,
    outputSchema: {
      indicators: 'array of strings',
      prevention: 'array of strings',
      remediation: 'array of strings'
    },
    temperature: 0.4
  };
}

/**
 * Interpolates template variables with concept values
 *
 * Replaces {{variable}} placeholders in prompt templates with
 * actual values from the Domain Model IR.
 */
export function interpolateTemplate(
  template: string,
  concepts: UniversalConcepts,
  additionalContext: Record<string, string> = {}
): string {
  let result = template;

  // Replace concept placeholders
  for (const [key, concept] of Object.entries(concepts)) {
    const placeholders = [
      `{{${key}Name}}`,
      `{{${key}}}`,
      `{{${key.toUpperCase()}Name}}`,
      `{{${key.toUpperCase()}}}`
    ];

    for (const placeholder of placeholders) {
      const regex = new RegExp(placeholder, 'g');
      result = result.replace(regex, concept.name);
    }

    // Replace synonyms placeholder
    const synonymsPlaceholder = `{{${key}Synonyms}}`;
    const synonyms = concept.synonyms.filter(Boolean).join(', ');
    result = result.replace(new RegExp(synonymsPlaceholder, 'g'), synonyms);
  }

  // Replace additional context placeholders
  for (const [key, value] of Object.entries(additionalContext)) {
    const placeholder = `{{${key}}}`;
    result = result.replace(new RegExp(placeholder, 'g'), value);
  }

  return result;
}

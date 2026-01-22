/**
 * Generation Module Entry Point
 *
 * Provides a clean API for template generation operations.
 * Exports orchestrator, types, and convenience functions for
 * CLI and external consumers.
 */
export { GenerationOrchestrator, generateMethodology } from './orchestrator.js';
export { TemplateEngine, getTemplateEngine, renderTemplate, renderTemplateSync } from './engine.js';
export { generateSkillFile, generateAgentFiles, generateHookFile, generateStateFiles, generateAll, generateAllWithOptions, } from './generators/index.js';
export type { TemplateHelpers, ViewModelConcept, ViewModelDomain, ViewModelConcepts, ViewModel, GenerationError, GenerationResult, TemplateData, } from './types.js';
export type { DomainModelIR } from '../interview/types.js';
//# sourceMappingURL=index.d.ts.map
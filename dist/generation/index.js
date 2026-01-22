/**
 * Generation Module Entry Point
 *
 * Provides a clean API for template generation operations.
 * Exports orchestrator, types, and convenience functions for
 * CLI and external consumers.
 */
// Export orchestrator class
export { GenerationOrchestrator, generateMethodology } from './orchestrator.js';
// Export template engine
export { TemplateEngine, getTemplateEngine, renderTemplate, renderTemplateSync } from './engine.js';
// Export generators
export { generateSkillFile, generateAgentFiles, generateHookFile, generateStateFiles, generateAll, generateAllWithOptions, } from './generators/index.js';
//# sourceMappingURL=index.js.map
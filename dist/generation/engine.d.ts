/**
 * Template Engine - Eta configuration and template caching
 *
 * Provides lazy-loading template compilation and caching
 * with custom delimiters to avoid YAML frontmatter conflicts.
 */
/**
 * Template engine configuration options
 */
export interface TemplateEngineOptions {
    templateDir?: string;
    autoClearCache?: boolean;
}
/**
 * Template Engine class
 *
 * Lazily compiles and caches Eta templates with custom delimiters.
 * Supports partial includes for template composition.
 */
export declare class TemplateEngine {
    private cache;
    private eta;
    private templateDir;
    private partialsConfigured;
    constructor(templateDir?: string);
    /**
     * Renders a template with the provided data
     *
     * @param templatePath - Relative path from templates directory (e.g., 'skill.md')
     * @param data - Data to pass to template
     * @returns Rendered template string
     */
    render(templatePath: string, data: Record<string, unknown>): Promise<string>;
    /**
     * Renders a template synchronously
     *
     * @param templatePath - Relative path from templates directory
     * @param data - Data to pass to template
     * @returns Rendered template string
     */
    renderSync(templatePath: string, data: Record<string, unknown>): string;
    /**
     * Configures partial templates for includes
     *
     * Note: Eta loads partials automatically from the views/partials directory
     * when using {{> partialName }} syntax. We don't need to manually register them.
     * This method exists for future custom partial loading needs.
     */
    configurePartials(): void;
    /**
     * Clears all cached templates
     * Useful for development when templates change frequently
     */
    clearCache(): void;
    /**
     * Gets cache statistics for debugging
     */
    getCacheStats(): {
        size: number;
        entries: string[];
    };
    /**
     * Resolves template path relative to template directory
     */
    private resolveTemplatePath;
    /**
     * Reads template file from disk
     */
    private readTemplateFile;
}
/**
 * Gets or creates the default template engine instance
 */
export declare function getTemplateEngine(): TemplateEngine;
/**
 * Convenience function to render a template
 *
 * @param templatePath - Relative path from templates directory
 * @param data - Data to pass to template
 * @returns Rendered template string
 */
export declare function renderTemplate(templatePath: string, data: Record<string, unknown>): Promise<string>;
/**
 * Synchronous convenience function to render a template
 *
 * @param templatePath - Relative path from templates directory
 * @param data - Data to pass to template
 * @returns Rendered template string
 */
export declare function renderTemplateSync(templatePath: string, data: Record<string, unknown>): string;
//# sourceMappingURL=engine.d.ts.map
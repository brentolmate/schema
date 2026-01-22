/**
 * Template Engine - Eta configuration and template caching
 *
 * Provides lazy-loading template compilation and caching
 * with custom delimiters to avoid YAML frontmatter conflicts.
 */
import { Eta } from 'eta';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const __filename = fileURLToPath(import.meta.url);
const __dirname = join(__filename, '..');
/**
 * Template Engine class
 *
 * Lazily compiles and caches Eta templates with custom delimiters.
 * Supports partial includes for template composition.
 */
export class TemplateEngine {
    cache = new Map();
    eta;
    partialsPath;
    templateDir;
    partialsConfigured = false;
    constructor(templateDir) {
        // Default to src/templates relative to project root
        this.templateDir = templateDir || join(__dirname, '../templates');
        this.partialsPath = join(this.templateDir, 'partials');
        // Configure Eta with custom delimiters to avoid YAML conflicts
        this.eta = new Eta({
            views: this.templateDir,
            tags: ['{{', '}}'], // Custom delimiters - avoids conflict with YAML frontmatter
            cache: false, // We manage our own cache
            autoEscape: false, // Generating markdown, not HTML
            useWith: false, // Better TypeScript support
            autoTrim: [false, false], // Control whitespace trimming
        });
    }
    /**
     * Renders a template with the provided data
     *
     * @param templatePath - Relative path from templates directory (e.g., 'skill.md')
     * @param data - Data to pass to template
     * @returns Rendered template string
     */
    async render(templatePath, data) {
        return this.renderSync(templatePath, data);
    }
    /**
     * Renders a template synchronously
     *
     * @param templatePath - Relative path from templates directory
     * @param data - Data to pass to template
     * @returns Rendered template string
     */
    renderSync(templatePath, data) {
        // Ensure partials are configured on first render
        if (!this.partialsConfigured) {
            this.configurePartials();
            this.partialsConfigured = true;
        }
        const fullPath = this.resolveTemplatePath(templatePath);
        const cacheKey = fullPath;
        // Check cache first
        const cached = this.cache.get(cacheKey);
        if (cached) {
            return cached.template(data);
        }
        // Read and compile template
        const templateContent = this.readTemplateFile(fullPath);
        const compiled = this.eta.compile(templateContent);
        // Cache the compiled template
        this.cache.set(cacheKey, {
            template: compiled,
            compiledAt: new Date(),
        });
        return compiled(data);
    }
    /**
     * Configures partial templates for includes
     * Reads files from partials directory and registers them
     */
    configurePartials() {
        if (!existsSync(this.partialsPath)) {
            // Partials directory doesn't exist yet - skip
            return;
        }
        const files = readdirSync(this.partialsPath);
        for (const file of files) {
            // Only process files starting with underscore (_)
            if (!file.startsWith('_') || !file.endsWith('.eta')) {
                continue;
            }
            const partialPath = join(this.partialsPath, file);
            const partialName = file.replace(/^_/, '').replace(/\.eta$/, '');
            const partialKey = `partials/${partialName}`;
            try {
                const content = readFileSync(partialPath, 'utf-8');
                const compiled = this.eta.compile(content);
                // Cache the partial
                this.cache.set(partialKey, {
                    template: compiled,
                    compiledAt: new Date(),
                });
            }
            catch (error) {
                // Log error but continue with other partials
                console.warn(`Warning: Failed to load partial '${partialName}':`, error);
            }
        }
    }
    /**
     * Clears all cached templates
     * Useful for development when templates change frequently
     */
    clearCache() {
        this.cache.clear();
        this.partialsConfigured = false;
    }
    /**
     * Gets cache statistics for debugging
     */
    getCacheStats() {
        return {
            size: this.cache.size,
            entries: Array.from(this.cache.keys()),
        };
    }
    /**
     * Resolves template path relative to template directory
     */
    resolveTemplatePath(templatePath) {
        // Add .eta extension if not present
        if (!templatePath.endsWith('.eta')) {
            templatePath = templatePath + '.eta';
        }
        return join(this.templateDir, templatePath);
    }
    /**
     * Reads template file from disk
     */
    readTemplateFile(fullPath) {
        if (!existsSync(fullPath)) {
            throw new Error(`Template not found: ${fullPath}`);
        }
        return readFileSync(fullPath, 'utf-8');
    }
}
/**
 * Default template engine instance
 * Uses src/templates as the template directory
 */
let defaultEngine = null;
/**
 * Gets or creates the default template engine instance
 */
export function getTemplateEngine() {
    if (!defaultEngine) {
        defaultEngine = new TemplateEngine();
    }
    return defaultEngine;
}
/**
 * Convenience function to render a template
 *
 * @param templatePath - Relative path from templates directory
 * @param data - Data to pass to template
 * @returns Rendered template string
 */
export async function renderTemplate(templatePath, data) {
    const engine = getTemplateEngine();
    return engine.render(templatePath, data);
}
/**
 * Synchronous convenience function to render a template
 *
 * @param templatePath - Relative path from templates directory
 * @param data - Data to pass to template
 * @returns Rendered template string
 */
export function renderTemplateSync(templatePath, data) {
    const engine = getTemplateEngine();
    return engine.renderSync(templatePath, data);
}
//# sourceMappingURL=engine.js.map
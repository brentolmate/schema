/**
 * Template Engine - Eta configuration and template caching
 *
 * Provides lazy-loading template compilation and caching
 * with custom delimiters to avoid YAML frontmatter conflicts.
 */
import { Eta } from 'eta';
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
/**
 * Resolves the default template directory
 *
 * Templates are stored in src/templates but when running from compiled code
 * we need to find them relative to the project root. This function handles
 * both development (running from src) and production (running from dist).
 */
function resolveDefaultTemplateDir() {
    // When running from dist, __dirname will be something like:
    // /path/to/project/dist/generation
    // We need to go up two levels to get to project root, then to src/templates
    const pathSegments = __dirname.split(join('dist', 'generation'));
    if (pathSegments.length > 1) {
        // We're in dist mode - use src/templates
        return join(pathSegments[0], 'src', 'templates');
    }
    // Fallback: try to go up from generation directory
    // This handles both src/generation and dist/generation cases
    const upOne = join(__dirname, '..');
    const srcTemplates = join(upOne, 'templates');
    const distTemplates = join(__dirname, '..', 'src', 'templates');
    // Check which one exists
    if (existsSync(srcTemplates)) {
        return srcTemplates;
    }
    if (existsSync(distTemplates)) {
        return distTemplates;
    }
    // Default to src/templates (will fail if doesn't exist, which is correct)
    return join(upOne, 'templates');
}
/**
 * Template Engine class
 *
 * Lazily compiles and caches Eta templates with custom delimiters.
 * Supports partial includes for template composition.
 */
export class TemplateEngine {
    cache = new Map();
    eta;
    templateDir;
    partialsConfigured = false;
    constructor(templateDir) {
        // Default to src/templates relative to project root
        this.templateDir = templateDir || resolveDefaultTemplateDir();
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
        // Bind compiled function to Eta instance for context
        const boundTemplate = compiled.bind(this.eta);
        // Cache the compiled template
        this.cache.set(cacheKey, {
            template: boundTemplate,
            compiledAt: new Date(),
        });
        return boundTemplate(data);
    }
    /**
     * Configures partial templates for includes
     *
     * Note: Eta loads partials automatically from the views/partials directory
     * when using {{> partialName }} syntax. We don't need to manually register them.
     * This method exists for future custom partial loading needs.
     */
    configurePartials() {
        // Eta automatically loads partials from views/partials directory
        // Partials should be referenced as {{> partialName }} in templates
        // No manual registration needed with our current setup
        this.partialsConfigured = true;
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
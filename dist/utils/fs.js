/**
 * File system utilities for Domain Model IR persistence
 * Handles saving, loading, and directory management for planning artifacts
 */
import * as fs from 'node:fs/promises';
import * as path from 'node:path';
import { serializeToMarkdown, parseFromMarkdown } from '../modeling/serializer.js';
/**
 * Saves a Domain Model IR to disk as Markdown with YAML frontmatter
 *
 * @param ir - The Domain Model IR to save
 * @param projectDir - Root project directory path
 * @param overwrite - If false, throws error if file already exists
 * @returns Promise resolving to absolute file path of saved IR
 * @throws Error if file exists and overwrite is false, or on write failure
 */
export async function saveDomainModel(ir, projectDir, overwrite = false) {
    const domainName = ir.meta.domainName;
    if (!domainName || domainName.trim() === '') {
        throw new Error('Cannot save Domain Model IR: missing domain name');
    }
    // Sanitize domain name for filesystem (replace spaces with hyphens, remove special chars)
    const sanitizedDomain = domainName
        .toLowerCase()
        .trim()
        .replace(/\s+/g, '-')
        .replace(/[^a-z0-9-]/g, '');
    const planningDir = await ensurePlanningDirectory(projectDir);
    const domainDir = path.join(planningDir, 'domains', sanitizedDomain);
    const filePath = path.join(domainDir, 'model.md');
    // Check if file exists
    try {
        await fs.access(filePath);
        if (!overwrite) {
            throw new Error(`Domain model already exists at ${filePath}. Use overwrite option to replace.`);
        }
    }
    catch {
        // File doesn't exist, which is what we want
    }
    // Ensure domain directory exists
    await fs.mkdir(domainDir, { recursive: true });
    // Serialize IR to Markdown
    const markdown = serializeToMarkdown(ir);
    // Write to file
    await fs.writeFile(filePath, markdown, 'utf-8');
    return filePath;
}
/**
 * Loads a Domain Model IR from disk
 *
 * @param domain - The domain name to load
 * @param projectDir - Root project directory path
 * @returns Promise resolving to the loaded Domain Model IR
 * @throws Error if file doesn't exist or cannot be parsed
 */
export async function loadDomainModel(domain, projectDir) {
    // Sanitize domain name to match saved format
    const sanitizedDomain = domain
        .toLowerCase()
        .trim()
        .replace(/\s+/g, '-')
        .replace(/[^a-z0-9-]/g, '');
    const filePath = path.join(projectDir, '.planning', 'domains', sanitizedDomain, 'model.md');
    try {
        await fs.access(filePath);
    }
    catch {
        throw new Error(`Domain model not found at ${filePath}. Run 'schema interview ${domain}' to create one.`);
    }
    const content = await fs.readFile(filePath, 'utf-8');
    try {
        return parseFromMarkdown(content);
    }
    catch (error) {
        throw new Error(`Failed to parse domain model at ${filePath}: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
}
/**
 * Ensures the planning directory structure exists
 *
 * @param projectDir - Root project directory path
 * @returns Promise resolving to absolute path of planning directory
 */
export async function ensurePlanningDirectory(projectDir) {
    const planningDir = path.join(projectDir, '.planning');
    const domainsDir = path.join(planningDir, 'domains');
    // Create directories with recursive option
    await fs.mkdir(domainsDir, { recursive: true });
    return planningDir;
}
/**
 * Checks if a domain model exists for the given domain
 *
 * @param domain - The domain name to check
 * @param projectDir - Root project directory path
 * @returns Promise resolving to true if model exists
 */
export async function domainModelExists(domain, projectDir) {
    const sanitizedDomain = domain
        .toLowerCase()
        .trim()
        .replace(/\s+/g, '-')
        .replace(/[^a-z0-9-]/g, '');
    const filePath = path.join(projectDir, '.planning', 'domains', sanitizedDomain, 'model.md');
    try {
        await fs.access(filePath);
        return true;
    }
    catch {
        return false;
    }
}
/**
 * Lists all available domain models in the project
 *
 * @param projectDir - Root project directory path
 * @returns Promise resolving to array of domain names
 */
export async function listDomainModels(projectDir) {
    const domainsDir = path.join(projectDir, '.planning', 'domains');
    try {
        await fs.access(domainsDir);
    }
    catch {
        return [];
    }
    const entries = await fs.readdir(domainsDir, { withFileTypes: true });
    const domains = [];
    for (const entry of entries) {
        if (entry.isDirectory()) {
            const modelPath = path.join(domainsDir, entry.name, 'model.md');
            try {
                await fs.access(modelPath);
                domains.push(entry.name);
            }
            catch {
                // model.md doesn't exist, skip this directory
            }
        }
    }
    return domains;
}
/**
 * Deletes a domain model from disk
 *
 * @param domain - The domain name to delete
 * @param projectDir - Root project directory path
 * @returns Promise resolving to true if deleted
 */
export async function deleteDomainModel(domain, projectDir) {
    const sanitizedDomain = domain
        .toLowerCase()
        .trim()
        .replace(/\s+/g, '-')
        .replace(/[^a-z0-9-]/g, '');
    const domainDir = path.join(projectDir, '.planning', 'domains', sanitizedDomain);
    try {
        await fs.rm(domainDir, { recursive: true, force: true });
        return true;
    }
    catch {
        return false;
    }
}
//# sourceMappingURL=fs.js.map
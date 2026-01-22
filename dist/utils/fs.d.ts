/**
 * File system utilities for Domain Model IR persistence
 * Handles saving, loading, and directory management for planning artifacts
 */
import type { DomainModelIR } from '../interview/types.js';
/**
 * Saves a Domain Model IR to disk as Markdown with YAML frontmatter
 *
 * @param ir - The Domain Model IR to save
 * @param projectDir - Root project directory path
 * @param overwrite - If false, throws error if file already exists
 * @returns Promise resolving to absolute file path of saved IR
 * @throws Error if file exists and overwrite is false, or on write failure
 */
export declare function saveDomainModel(ir: DomainModelIR, projectDir: string, overwrite?: boolean): Promise<string>;
/**
 * Loads a Domain Model IR from disk
 *
 * @param domain - The domain name to load
 * @param projectDir - Root project directory path
 * @returns Promise resolving to the loaded Domain Model IR
 * @throws Error if file doesn't exist or cannot be parsed
 */
export declare function loadDomainModel(domain: string, projectDir: string): Promise<DomainModelIR>;
/**
 * Ensures the planning directory structure exists
 *
 * @param projectDir - Root project directory path
 * @returns Promise resolving to absolute path of planning directory
 */
export declare function ensurePlanningDirectory(projectDir: string): Promise<string>;
/**
 * Checks if a domain model exists for the given domain
 *
 * @param domain - The domain name to check
 * @param projectDir - Root project directory path
 * @returns Promise resolving to true if model exists
 */
export declare function domainModelExists(domain: string, projectDir: string): Promise<boolean>;
/**
 * Lists all available domain models in the project
 *
 * @param projectDir - Root project directory path
 * @returns Promise resolving to array of domain names
 */
export declare function listDomainModels(projectDir: string): Promise<string[]>;
/**
 * Deletes a domain model from disk
 *
 * @param domain - The domain name to delete
 * @param projectDir - Root project directory path
 * @returns Promise resolving to true if deleted
 */
export declare function deleteDomainModel(domain: string, projectDir: string): Promise<boolean>;
//# sourceMappingURL=fs.d.ts.map
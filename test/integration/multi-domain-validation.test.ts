/**
 * Multi-Domain Validation Integration Tests
 *
 * Tests the complete validation of all three generated methodology systems:
 * - Creative domain (Portfolio/Artwork)
 * - Technical domain (API System/Endpoint)
 * - Research domain (Market Research Study)
 *
 * This test suite validates:
 * 1. Domain-specific validation (each domain independently works)
 * 2. Cross-domain pattern validation (domains are meaningfully different)
 * 3. Universal concept mapping (same concepts map coherently to different terminologies)
 * 4. Structural validation (all domains have consistent file structure)
 */

import { describe, it, expect } from '@jest/globals';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { parse } from 'yaml';
import { fileURLToPath } from 'node:url';

// Domain types
type Domain = 'creative' | 'technical' | 'research';

// Universal concept keys
const UNIVERSAL_CONCEPTS = ['project', 'unit', 'phase', 'artifact', 'degradation', 'verification'] as const;

// Domain fixture paths - ES module compatible __dirname
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const FIXTURES_BASE = resolve(__dirname, '../fixtures/domains');

/**
 * Load domain model from test fixtures
 */
function loadDomainFixture(domain: Domain): any {
  const modelPath = resolve(FIXTURES_BASE, domain, 'model.md');
  const content = readFileSync(modelPath, 'utf-8');

  // Parse YAML frontmatter
  const frontmatterMatch = content.match(/^---\n([\s\S]+?)\n---/);
  if (!frontmatterMatch) {
    throw new Error(`No YAML frontmatter found in ${modelPath}`);
  }

  return parse(frontmatterMatch[1]);
}

/**
 * Validate all six universal concepts are present in domain model
 */
function validateUniversalConcepts(model: any, domain: Domain): {
  valid: boolean;
  missing: string[];
  present: string[];
} {
  const present: string[] = [];
  const missing: string[] = [];

  for (const concept of UNIVERSAL_CONCEPTS) {
    if (model.concepts?.[concept]?.name) {
      present.push(concept);
    } else {
      missing.push(concept);
    }
  }

  return {
    valid: missing.length === 0,
    missing,
    present,
  };
}

/**
 * Extract domain concept names for comparison
 */
function extractConceptNames(model: any): Record<string, string> {
  const names: Record<string, string> = {};
  for (const concept of UNIVERSAL_CONCEPTS) {
    if (model.concepts?.[concept]?.name) {
      names[concept] = model.concepts[concept].name;
    }
  }
  return names;
}

/**
 * Get all generated files for a domain
 */
function getGeneratedFiles(domain: Domain): string[] {
  const generatedDir = resolve(FIXTURES_BASE, domain, 'generated');
  const files: string[] = [];

  function scanDir(dir: string, base: string = ''): void {
    const entries = readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = resolve(dir, entry.name);
      const relativePath = base ? `${base}/${entry.name}` : entry.name;
      if (entry.isDirectory()) {
        scanDir(fullPath, relativePath);
      } else if (entry.isFile()) {
        files.push(relativePath);
      }
    }
  }

  if (existsSync(generatedDir)) {
    scanDir(generatedDir);
  }

  return files.sort();
}

/**
 * Validate YAML frontmatter in a markdown file
 */
function validateYamlFrontmatter(filePath: string): {
  valid: boolean;
  hasFrontmatter: boolean;
  hasRequiredFields: boolean;
  errors: string[];
} {
  const errors: string[] = [];
  let hasFrontmatter = false;
  let hasRequiredFields = false;

  try {
    const content = readFileSync(filePath, 'utf-8');
    const frontmatterMatch = content.match(/^---\n([\s\S]+?)\n---/);
    hasFrontmatter = !!frontmatterMatch;

    if (frontmatterMatch) {
      try {
        const yaml = parse(frontmatterMatch[1]);

        // Check for common required fields in SKILL.md
        // Note: tools field is optional for methodology files - user-specific
        if (filePath.endsWith('SKILL.md')) {
          hasRequiredFields = !!(yaml?.name && yaml?.description);
          if (!yaml?.name) errors.push('Missing "name" field');
          if (!yaml?.description) errors.push('Missing "description" field');
        }
      } catch (e) {
        errors.push(`YAML parse error: ${e}`);
      }
    }
  } catch (e) {
    errors.push(`File read error: ${e}`);
  }

  return {
    valid: errors.length === 0,
    hasFrontmatter,
    hasRequiredFields,
    errors,
  };
}

/**
 * Validate JSON file structure
 */
function validateJsonFile(filePath: string): {
  valid: boolean;
  parseError?: string;
  hasRequiredFields: boolean;
} {
  try {
    const content = readFileSync(filePath, 'utf-8');
    const json = JSON.parse(content);

    // For hook.json, check for description and hooks object
    if (filePath.endsWith('hook.json')) {
      const hasRequired = !!(json?.description && json?.hooks);
      return {
        valid: true,
        hasRequiredFields: hasRequired,
      };
    }

    return { valid: true, hasRequiredFields: true };
  } catch (e) {
    return {
      valid: false,
      parseError: String(e),
      hasRequiredFields: false,
    };
  }
}

/**
 * Compare two domain concepts to verify they are meaningfully different
 */
function compareDomainConcepts(
  domainA: Domain,
  domainB: Domain,
  namesA: Record<string, string>,
  namesB: Record<string, string>
): {
  meaningfullyDifferent: boolean;
  identicalConcepts: string[];
  details: Array<{ concept: string; domainA: string; domainB: string }>;
} {
  const identicalConcepts: string[] = [];
  const details: Array<{ concept: string; domainA: string; domainB: string }> = [];

  for (const concept of UNIVERSAL_CONCEPTS) {
    const nameA = namesA[concept];
    const nameB = namesB[concept];

    details.push({ concept, domainA: nameA || 'MISSING', domainB: nameB || 'MISSING' });

    // Concepts should be different (case-insensitive)
    if (nameA && nameB && nameA.toLowerCase() === nameB.toLowerCase()) {
      identicalConcepts.push(concept);
    }
  }

  return {
    meaningfullyDifferent: identicalConcepts.length === 0,
    identicalConcepts,
    details,
  };
}

describe('Multi-Domain Validation', () => {
  describe('Domain-specific validation', () => {
    describe('Creative domain', () => {
      const domain: Domain = 'creative';
      let model: any;

      beforeAll(() => {
        model = loadDomainFixture(domain);
      });

      it('should load domain model from fixtures', () => {
        expect(model).toBeDefined();
        expect(model.schema).toBe('schema-domain-model/v1');
        expect(model.domain).toBe(domain);
      });

      it('should have all six universal concepts', () => {
        const validation = validateUniversalConcepts(model, domain);

        expect(validation.valid).toBe(true);
        expect(validation.missing).toHaveLength(0);
        expect(validation.present).toHaveLength(6);
      });

      it('should map project to Portfolio', () => {
        expect(model.concepts.project.name).toBe('Portfolio');
      });

      it('should map unit to Artwork', () => {
        expect(model.concepts.unit.name).toBe('Artwork');
      });

      it('should map phase to Creative Cycle', () => {
        expect(model.concepts.phase.name).toBe('Creative Cycle');
      });

      it('should map artifact to Artwork Files', () => {
        expect(model.concepts.artifact.name).toBe('Artwork Files');
      });

      it('should map degradation to Style Drift', () => {
        expect(model.concepts.degradation.name).toBe('Style Drift');
      });

      it('should map verification to Critique', () => {
        expect(model.concepts.verification.name).toBe('Critique');
      });

      it('should have all generated files', () => {
        const files = getGeneratedFiles(domain);

        expect(files.length).toBeGreaterThan(0);
        expect(files).toContain('SKILL.md');
        expect(files).toContain('hook.json');
        expect(files.some(f => f.startsWith('agents/'))).toBe(true);
      });

      it('should have valid YAML frontmatter in SKILL.md', () => {
        const skillPath = resolve(FIXTURES_BASE, domain, 'generated', 'SKILL.md');
        const validation = validateYamlFrontmatter(skillPath);

        expect(validation.hasFrontmatter).toBe(true);
        expect(validation.hasRequiredFields).toBe(true);
        expect(validation.valid).toBe(true);
      });

      it('should have valid JSON hook file', () => {
        const hookPath = resolve(FIXTURES_BASE, domain, 'generated', 'hook.json');
        const validation = validateJsonFile(hookPath);

        expect(validation.valid).toBe(true);
        expect(validation.parseError).toBeUndefined();
        expect(validation.hasRequiredFields).toBe(true);
      });

      it('should have phase-specific agent files', () => {
        const files = getGeneratedFiles(domain);
        const agentFiles = files.filter(f => f.startsWith('agents/'));

        expect(agentFiles.length).toBeGreaterThanOrEqual(4); // At least 4 phases
      });
    });

    describe('Technical domain', () => {
      const domain: Domain = 'technical';
      let model: any;

      beforeAll(() => {
        model = loadDomainFixture(domain);
      });

      it('should load domain model from fixtures', () => {
        expect(model).toBeDefined();
        expect(model.schema).toBe('schema-domain-model/v1');
        expect(model.domain).toBe(domain);
      });

      it('should have all six universal concepts', () => {
        const validation = validateUniversalConcepts(model, domain);

        expect(validation.valid).toBe(true);
        expect(validation.missing).toHaveLength(0);
        expect(validation.present).toHaveLength(6);
      });

      it('should map project to API System', () => {
        expect(model.concepts.project.name).toBe('API System');
      });

      it('should map unit to Endpoint', () => {
        expect(model.concepts.unit.name).toBe('Endpoint');
      });

      it('should map phase to Development Lifecycle', () => {
        expect(model.concepts.phase.name).toBe('Development Lifecycle');
      });

      it('should map artifact to API Artifacts', () => {
        expect(model.concepts.artifact.name).toBe('API Artifacts');
      });

      it('should map degradation to API Drift', () => {
        expect(model.concepts.degradation.name).toBe('API Drift');
      });

      it('should map verification to Contract Testing', () => {
        expect(model.concepts.verification.name).toBe('Contract Testing');
      });

      it('should have all generated files', () => {
        const files = getGeneratedFiles(domain);

        expect(files.length).toBeGreaterThan(0);
        expect(files).toContain('SKILL.md');
        expect(files).toContain('hook.json');
        expect(files.some(f => f.startsWith('agents/'))).toBe(true);
      });

      it('should have valid YAML frontmatter in SKILL.md', () => {
        const skillPath = resolve(FIXTURES_BASE, domain, 'generated', 'SKILL.md');
        const validation = validateYamlFrontmatter(skillPath);

        expect(validation.hasFrontmatter).toBe(true);
        expect(validation.hasRequiredFields).toBe(true);
        expect(validation.valid).toBe(true);
      });

      it('should have valid JSON hook file', () => {
        const hookPath = resolve(FIXTURES_BASE, domain, 'generated', 'hook.json');
        const validation = validateJsonFile(hookPath);

        expect(validation.valid).toBe(true);
        expect(validation.parseError).toBeUndefined();
        expect(validation.hasRequiredFields).toBe(true);
      });

      it('should have phase-specific agent files', () => {
        const files = getGeneratedFiles(domain);
        const agentFiles = files.filter(f => f.startsWith('agents/'));

        expect(agentFiles.length).toBeGreaterThanOrEqual(4); // At least 4 phases
      });
    });

    describe('Research domain', () => {
      const domain: Domain = 'research';
      let model: any;

      beforeAll(() => {
        model = loadDomainFixture(domain);
      });

      it('should load domain model from fixtures', () => {
        expect(model).toBeDefined();
        expect(model.schema).toBe('schema-domain-model/v1');
        expect(model.domain).toBe(domain);
      });

      it('should have all six universal concepts', () => {
        const validation = validateUniversalConcepts(model, domain);

        expect(validation.valid).toBe(true);
        expect(validation.missing).toHaveLength(0);
        expect(validation.present).toHaveLength(6);
      });

      it('should map project to Market Research Study', () => {
        expect(model.concepts.project.name).toBe('Market Research Study');
      });

      it('should map unit to Study Activity', () => {
        expect(model.concepts.unit.name).toBe('Study Activity');
      });

      it('should map phase to Research Phase', () => {
        expect(model.concepts.phase.name).toBe('Research Phase');
      });

      it('should map artifact to Research Deliverables', () => {
        expect(model.concepts.artifact.name).toBe('Research Deliverables');
      });

      it('should map degradation to Data Quality Issues', () => {
        expect(model.concepts.degradation.name).toBe('Data Quality Issues');
      });

      it('should map verification to Research Validation', () => {
        expect(model.concepts.verification.name).toBe('Research Validation');
      });

      it('should have all generated files', () => {
        const files = getGeneratedFiles(domain);

        expect(files.length).toBeGreaterThan(0);
        expect(files).toContain('SKILL.md');
        expect(files).toContain('hook.json');
        expect(files.some(f => f.startsWith('agents/'))).toBe(true);
      });

      it('should have valid YAML frontmatter in SKILL.md', () => {
        const skillPath = resolve(FIXTURES_BASE, domain, 'generated', 'SKILL.md');
        const validation = validateYamlFrontmatter(skillPath);

        expect(validation.hasFrontmatter).toBe(true);
        expect(validation.hasRequiredFields).toBe(true);
        expect(validation.valid).toBe(true);
      });

      it('should have valid JSON hook file', () => {
        const hookPath = resolve(FIXTURES_BASE, domain, 'generated', 'hook.json');
        const validation = validateJsonFile(hookPath);

        expect(validation.valid).toBe(true);
        expect(validation.parseError).toBeUndefined();
        expect(validation.hasRequiredFields).toBe(true);
      });

      it('should have phase-specific agent files', () => {
        const files = getGeneratedFiles(domain);
        const agentFiles = files.filter(f => f.startsWith('agents/'));

        expect(agentFiles.length).toBeGreaterThanOrEqual(4); // At least 4 phases
      });
    });
  });

  describe('Cross-domain pattern validation', () => {
    let creativeModel: any;
    let technicalModel: any;
    let researchModel: any;

    beforeAll(() => {
      creativeModel = loadDomainFixture('creative');
      technicalModel = loadDomainFixture('technical');
      researchModel = loadDomainFixture('research');
    });

    it('should have consistent file structure across all domains', () => {
      const creativeFiles = getGeneratedFiles('creative');
      const technicalFiles = getGeneratedFiles('technical');
      const researchFiles = getGeneratedFiles('research');

      // All domains should have SKILL.md
      expect(creativeFiles).toContain('SKILL.md');
      expect(technicalFiles).toContain('SKILL.md');
      expect(researchFiles).toContain('SKILL.md');

      // All domains should have hook.json
      expect(creativeFiles).toContain('hook.json');
      expect(technicalFiles).toContain('hook.json');
      expect(researchFiles).toContain('hook.json');

      // All domains should have agents directory
      expect(creativeFiles.some(f => f.startsWith('agents/'))).toBe(true);
      expect(technicalFiles.some(f => f.startsWith('agents/'))).toBe(true);
      expect(researchFiles.some(f => f.startsWith('agents/'))).toBe(true);
    });

    it('should use different terminology for universal concepts', () => {
      const creativeNames = extractConceptNames(creativeModel);
      const technicalNames = extractConceptNames(technicalModel);
      const researchNames = extractConceptNames(researchModel);

      // Creative vs Technical
      const creativeTechnical = compareDomainConcepts('creative', 'technical', creativeNames, technicalNames);
      expect(creativeTechnical.meaningfullyDifferent).toBe(true);
      expect(creativeTechnical.identicalConcepts).toHaveLength(0);

      // Creative vs Research
      const creativeResearch = compareDomainConcepts('creative', 'research', creativeNames, researchNames);
      expect(creativeResearch.meaningfullyDifferent).toBe(true);
      expect(creativeResearch.identicalConcepts).toHaveLength(0);

      // Technical vs Research
      const technicalResearch = compareDomainConcepts('technical', 'research', technicalNames, researchNames);
      expect(technicalResearch.meaningfullyDifferent).toBe(true);
      expect(technicalResearch.identicalConcepts).toHaveLength(0);
    });

    it('should verify creative domain uses creative-specific vocabulary', () => {
      const names = extractConceptNames(creativeModel);

      // Creative-specific terms
      expect(names.project).toContain('Portfolio');
      expect(names.unit).toContain('Artwork');
      expect(names.phase).toContain('Cycle');
      expect(names.artifact).toContain('Files');
      expect(names.degradation).toContain('Drift');
      expect(names.verification).toContain('Critique');
    });

    it('should verify technical domain uses technical-specific vocabulary', () => {
      const names = extractConceptNames(technicalModel);

      // Technical-specific terms
      expect(names.project).toContain('API');
      expect(names.unit).toBe('Endpoint');
      expect(names.phase).toContain('Lifecycle');
      expect(names.artifact).toContain('Artifacts');
      expect(names.degradation).toContain('Drift');
      expect(names.verification).toContain('Testing');
    });

    it('should verify research domain uses research-specific vocabulary', () => {
      const names = extractConceptNames(researchModel);

      // Research-specific terms
      expect(names.project).toContain('Research');
      expect(names.unit).toContain('Study');
      expect(names.phase).toContain('Phase');
      expect(names.artifact).toContain('Deliverables');
      expect(names.degradation).toContain('Quality');
      expect(names.verification).toContain('Validation');
    });
  });

  describe('Universal concept mapping analysis', () => {
    let creativeModel: any;
    let technicalModel: any;
    let researchModel: any;

    beforeAll(() => {
      creativeModel = loadDomainFixture('creative');
      technicalModel = loadDomainFixture('technical');
      researchModel = loadDomainFixture('research');
    });

    it('should demonstrate universal project concept maps coherently', () => {
      expect(creativeModel.concepts.project.name).toBe('Portfolio');
      expect(technicalModel.concepts.project.name).toBe('API System');
      expect(researchModel.concepts.project.name).toBe('Market Research Study');

      // All should have completion criteria
      expect(creativeModel.concepts.project.completionCriteria).toBeDefined();
      expect(technicalModel.concepts.project.completionCriteria).toBeDefined();
      expect(researchModel.concepts.project.completionCriteria).toBeDefined();
    });

    it('should demonstrate universal unit concept maps coherently', () => {
      expect(creativeModel.concepts.unit.name).toBe('Artwork');
      expect(technicalModel.concepts.unit.name).toBe('Endpoint');
      expect(researchModel.concepts.unit.name).toBe('Study Activity');

      // All should have completion criteria
      expect(creativeModel.concepts.unit.completionCriteria).toBeDefined();
      expect(technicalModel.concepts.unit.completionCriteria).toBeDefined();
      expect(researchModel.concepts.unit.completionCriteria).toBeDefined();
    });

    it('should demonstrate universal phase concept maps coherently', () => {
      expect(creativeModel.concepts.phase.name).toBe('Creative Cycle');
      expect(technicalModel.concepts.phase.name).toBe('Development Lifecycle');
      expect(researchModel.concepts.phase.name).toBe('Research Phase');

      // All should have phase ordering
      expect(creativeModel.concepts.phase.ordering).toBeDefined();
      expect(technicalModel.concepts.phase.ordering).toBeDefined();
      expect(researchModel.concepts.phase.ordering).toBeDefined();
    });

    it('should demonstrate universal artifact concept maps coherently', () => {
      expect(creativeModel.concepts.artifact.name).toBe('Artwork Files');
      expect(technicalModel.concepts.artifact.name).toBe('API Artifacts');
      expect(researchModel.concepts.artifact.name).toBe('Research Deliverables');

      // All should have formats
      expect(creativeModel.concepts.artifact.formats).toBeDefined();
      expect(technicalModel.concepts.artifact.formats).toBeDefined();
      expect(researchModel.concepts.artifact.formats).toBeDefined();
    });

    it('should demonstrate universal degradation concept maps coherently', () => {
      expect(creativeModel.concepts.degradation.name).toBe('Style Drift');
      expect(technicalModel.concepts.degradation.name).toBe('API Drift');
      expect(researchModel.concepts.degradation.name).toBe('Data Quality Issues');

      // All should have sources/symptoms
      expect(creativeModel.concepts.degradation.sources).toBeDefined();
      expect(technicalModel.concepts.degradation.sources).toBeDefined();
      expect(researchModel.concepts.degradation.sources).toBeDefined();
    });

    it('should demonstrate universal verification concept maps coherently', () => {
      expect(creativeModel.concepts.verification.name).toBe('Critique');
      expect(technicalModel.concepts.verification.name).toBe('Contract Testing');
      expect(researchModel.concepts.verification.name).toBe('Research Validation');

      // All should have methods
      expect(creativeModel.concepts.verification.methods).toBeDefined();
      expect(technicalModel.concepts.verification.methods).toBeDefined();
      expect(researchModel.concepts.verification.methods).toBeDefined();
    });

    it('should show verification always involves peer/review processes', () => {
      const creativeMethods = creativeModel.concepts.verification.methods.join(' ').toLowerCase();
      const technicalMethods = technicalModel.concepts.verification.methods.join(' ').toLowerCase();
      const researchMethods = researchModel.concepts.verification.methods.join(' ').toLowerCase();

      // All should have some form of review or validation
      expect(creativeMethods).toMatch(/(critique|review|peer|feedback)/);
      expect(technicalMethods).toMatch(/(test|validation|review)/);
      expect(researchMethods).toMatch(/(validation|review|peer)/);
    });
  });

  describe('Structural validation', () => {
    it('should have valid YAML frontmatter across all SKILL.md files', () => {
      const domains: Domain[] = ['creative', 'technical', 'research'];

      for (const domain of domains) {
        const skillPath = resolve(FIXTURES_BASE, domain, 'generated', 'SKILL.md');
        const validation = validateYamlFrontmatter(skillPath);

        expect(validation.hasFrontmatter).toBe(true);
        expect(validation.errors).toHaveLength(0);
      }
    });

    it('should have valid JSON hook files across all domains', () => {
      const domains: Domain[] = ['creative', 'technical', 'research'];

      for (const domain of domains) {
        const hookPath = resolve(FIXTURES_BASE, domain, 'generated', 'hook.json');
        const validation = validateJsonFile(hookPath);

        expect(validation.valid).toBe(true);
        expect(validation.parseError).toBeUndefined();
      }
    });

    it('should have consistent file counts across domains', () => {
      const creativeFiles = getGeneratedFiles('creative');
      const technicalFiles = getGeneratedFiles('technical');
      const researchFiles = getGeneratedFiles('research');

      // All domains should have similar file counts (within reasonable range)
      // Creative: 17 files, Technical: 13 files, Research: 13 files
      expect(creativeFiles.length).toBeGreaterThan(10);
      expect(technicalFiles.length).toBeGreaterThan(10);
      expect(researchFiles.length).toBeGreaterThan(10);

      // Max variance should not be excessive (more than 2x)
      const maxFiles = Math.max(creativeFiles.length, technicalFiles.length, researchFiles.length);
      const minFiles = Math.min(creativeFiles.length, technicalFiles.length, researchFiles.length);
      expect(maxFiles / minFiles).toBeLessThan(2.5);
    });
  });

  describe('Orthogonal cognitive mode validation', () => {
    it('should confirm creative represents subjective/artistic mode', () => {
      const model = loadDomainFixture('creative');

      // Creative domain keywords
      const content = JSON.stringify(model).toLowerCase();
      expect(content).toMatch(/(artistic|creative|portfolio|artwork|critique|style)/);
    });

    it('should confirm technical represents objective/measurable mode', () => {
      const model = loadDomainFixture('technical');

      // Technical domain keywords
      const content = JSON.stringify(model).toLowerCase();
      expect(content).toMatch(/(api|endpoint|contract|test|deploy|specification)/);
    });

    it('should confirm research represents analytical/inquiry mode', () => {
      const model = loadDomainFixture('research');

      // Research domain keywords
      const content = JSON.stringify(model).toLowerCase();
      expect(content).toMatch(/(research|hypothesis|analysis|data|insights|validation|study)/);
    });

    it('should confirm all three cognitive modes are meaningfully different', () => {
      const creativeModel = loadDomainFixture('creative');
      const technicalModel = loadDomainFixture('technical');
      const researchModel = loadDomainFixture('research');

      const creativeText = JSON.stringify(creativeModel).toLowerCase();
      const technicalText = JSON.stringify(technicalModel).toLowerCase();
      const researchText = JSON.stringify(researchModel).toLowerCase();

      // Creative should not have technical keywords
      expect(creativeText).not.toMatch(/endpoint|api system/);

      // Technical should not have creative keywords
      expect(technicalText).not.toMatch(/artwork|portfolio/);

      // Research should not have creative or technical keywords
      expect(researchText).not.toMatch(/artwork|endpoint/);
    });
  });
});

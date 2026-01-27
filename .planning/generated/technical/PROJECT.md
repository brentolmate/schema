# API System Reference

## Core Value

Work is organized in **API System** (API system, API project, service, API suite, REST API, GraphQL API). The atomic unit of work is the **Endpoint** (endpoint, route, resource, operation, API method). Work progresses through: Design Implement Test Deploy. Persistent outputs are **API Artifacts** (API artifacts, specifications, documentation, contracts, API definition). Over time, **API Drift** (API drift, technical debt, contract violations, breaking changes, version conflicts) may accumulate. Quality is ensured through **Contract Testing** (contract testing, integration testing, API testing, validation, compliance testing).

## Key Concepts

This methodology uses api systems to organize work in the technical domain.

### API System

The primary container for work. A cohesive collection of API endpoints that work together to provide a complete service interface. API systems represent the complete contract between client and server, encompassing all resources, operations, and data models..



### Endpoint

The atomic unit of work. The smallest atomic API unit that handles a specific HTTP method and path combination. Each endpoint represents a single operation (GET, POST, PUT, DELETE, etc.) on a resource and can be independently tested, documented, and versioned..



**Completion Criteria:** Request handling implemented, Response format defined, Error cases covered, Authentication/authorization checks in place, Unit tests passing, and Documentation complete

### Development Lifecycle

The structured workflow through which API endpoints progress from concept to production deployment..



**Workflow:** Design → Implement → Test → Deploy

### API Artifacts

Persistent outputs that define the API contract, implementation, and documentation..



**Formats:** OpenAPI/Swagger specification (YAML/JSON), Endpoint implementation code, API documentation (Markdown, HTML), Postman collections, Integration test suites, Mock servers, and API gateway configurations

### API Drift

The gradual divergence between API contract and implementation, or between documentation and actual behavior, leading to client confusion and integration failures..



**Sources:** Undocumented breaking changes, Implementation diverging from OpenAPI spec, Inconsistent error responses, Missing or outdated documentation, Skipping proper versioning, Bypassing contract testing, and Accumulating technical shortcuts

### Contract Testing

The process of verifying that API implementation matches its specification, responds correctly to valid and invalid inputs, and maintains backward compatibility..



**Methods:** OpenAPI schema validation, Contract testing (Pact, Schemathesis), Integration testing, Load testing, Security testing (OWASP ZAP), Documentation generation validation, Backward compatibility testing, and Consumer-driven contract testing



## Vocabulary

Domain-specific terminology for technical:

| Term | Synonyms |
|------|----------|
| API System |  |
| Endpoint |  |
| Development Lifecycle |  |
| API Artifacts |  |
| API Drift |  |
| Contract Testing |  |

## Typical Workflow

1. Design
2. Implement
3. Test
4. Deploy

---
*Methodology for technical domain*
*Generated: 2026-01-27*

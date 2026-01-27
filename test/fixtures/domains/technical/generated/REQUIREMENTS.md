# Requirements: technical

## Core Requirements

The technical methodology requires:

1. **API System Organization**
   - Work must be organized into api systems
   - Each api system has a clear scope and boundary

2. **Endpoint Definition**
   - Work should be broken down into atomic endpoints
   - Each endpoint must be independently completable

3. **Development Lifecycle Progression**
   - Work should follow the defined workflow stages
   - Sequence: Design → Implement → Test → Deploy

4. **API Artifacts Production**
   - Persistent api artifactses must be produced
   - Valid formats: OpenAPI/Swagger specification (YAML/JSON), Endpoint implementation code, API documentation (Markdown, HTML), Postman collections, Integration test suites, Mock servers, and API gateway configurations

## API System Requirements

### Endpoint Completion Criteria

Each endpoint must meet these criteria:

- Request handling implemented
- Response format defined
- Error cases covered
- Authentication/authorization checks in place
- Unit tests passing
- Documentation complete

### API Artifacts Standards

API Artifacts must follow these format standards:

- OpenAPI/Swagger specification (YAML/JSON)
- Endpoint implementation code
- API documentation (Markdown, HTML)
- Postman collections
- Integration test suites
- Mock servers
- API gateway configurations

## Verification Requirements

### Contract Testing Standards

Quality is ensured through contract testing.

**Required Methods:**
- OpenAPI schema validation
- Contract testing (Pact, Schemathesis)
- Integration testing
- Load testing
- Security testing (OWASP ZAP)
- Documentation generation validation
- Backward compatibility testing
- Consumer-driven contract testing

## API Drift Prevention

To prevent accumulation of api drift:

- Undocumented breaking changes
- Implementation diverging from OpenAPI spec
- Inconsistent error responses
- Missing or outdated documentation
- Skipping proper versioning
- Bypassing contract testing
- Accumulating technical shortcuts


---
*Requirements for technical methodology*
*Last updated: 2026-01-27*

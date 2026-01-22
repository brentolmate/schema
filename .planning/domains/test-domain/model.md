---
schema: schema-domain-model/v1
domain: Test Domain
generatedAt: '2026-01-22T12:00:00.000Z'
concepts:
  project:
    name: Project
    synonyms:
      - initiative
      - effort
    description: A temporary endeavor undertaken to create a unique product
  unit:
    name: Task
    synonyms:
      - activity
      - action
    description: A distinct piece of work that can be completed independently
    completionCriteria:
      - All acceptance criteria met
      - Code reviewed and approved
  phase:
    name: Stage
    synonyms:
      - step
      - segment
    description: A distinct period in the lifecycle of a project
    ordering:
      - Planning
      - Execution
      - Review
  artifact:
    name: Deliverable
    synonyms:
      - output
      - product
    description: Any unique and verifiable product produced by a project
    formats:
      - Document
      - Software
      - Presentation
  degradation:
    name: Technical Debt
    synonyms:
      - liability
      - obligation
    description: The implied cost of additional rework caused by choosing an easy solution
    sources:
      - Time pressure
      - Lack of knowledge
      - Changing requirements
  verification:
    name: Quality Assurance
    synonyms:
      - testing
      - validation
    description: The process of verifying whether a product meets requirements
    methods:
      - Code review
      - Unit testing
      - Integration testing
    frequency: Every phase
---

# Test Domain Domain Model

## Overview

This domain organizes work around projects called **Project** (initiative, effort). The atomic unit of work is the **Task** (activity, action). Work progresses through phases: Planning → Execution → Review. Persistent outputs are **Deliverable** (output, product). Over time, **Technical Debt** (liability, obligation) can degrade. Work is verified through **Quality Assurance** (testing, validation).

## Universal Concepts

### Project: Project

**Domain terminology:** Project

**Also known as:** initiative, effort

A temporary endeavor undertaken to create a unique product

### Unit: Task

**Domain terminology:** Task

**Also known as:** activity, action

A distinct piece of work that can be completed independently

**Completion criteria:**
- All acceptance criteria met
- Code reviewed and approved

### Phase: Stage

**Domain terminology:** Stage

**Also known as:** step, segment

A distinct period in the lifecycle of a project

**Typical sequence:**
Planning → Execution → Review

### Artifact: Deliverable

**Domain terminology:** Deliverable

**Also known as:** output, product

Any unique and verifiable product produced by a project

**Formats:**
- Document
- Software
- Presentation

### Degradation: Technical Debt

**Domain terminology:** Technical Debt

**Also known as:** liability, obligation

The implied cost of additional rework caused by choosing an easy solution

**Sources/symptoms:**
- Time pressure
- Lack of knowledge
- Changing requirements

### Verification: Quality Assurance

**Domain terminology:** Quality Assurance

**Also known as:** testing, validation

The process of verifying whether a product meets requirements

**Verification methods:**
- Code review
- Unit testing
- Integration testing

## Typical Workflow

The typical Project follows this sequence:

1. Planning
2. Execution
3. Review

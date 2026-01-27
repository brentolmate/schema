---
schema: schema-domain-model/v1
domain: creative
generatedAt: 2025-01-27T18:00:00Z
concepts:
  project:
    name: Portfolio
    synonyms:
      - portfolio
      - collection
      - series
      - exhibition
      - body of work
    description: A cohesive collection of creative work unified by theme, medium, or narrative arc. Portfolios represent sustained creative exploration and often culminate in exhibitions or publications.
    completionCriteria:
      - Minimum number of completed pieces
      - Thematic coherence across works
      - Documentation and artist statement
      - Presentation readiness
  unit:
    name: Artwork
    synonyms:
      - artwork
      - piece
      - composition
      - work
      - creation
    description: The smallest atomic creative output that can be evaluated, presented, or published as a complete entity. Each artwork represents a single creative vision from conception to realization.
    completionCriteria:
      - Core concept or vision realized
      - Technical execution meets artist's standards
      - Documentation captured (process photos, notes)
      - Presentation ready (framed, formatted, or installed)
  phase:
    name: Creative Cycle
    synonyms:
      - cycle
      - stage
      - step
    description: The iterative process through which creative work develops, from initial spark to final realization.
    ordering:
      - Concept
      - Sketch
      - Develop
      - Refine
      - Complete
  artifact:
    name: Artwork Files
    synonyms:
      - artwork files
      - portfolio pieces
      - creative outputs
      - deliverables
    description: Tangible outputs of the creative process in various formats depending on medium and intended presentation.
    formats:
      - Digital image files (RAW, PSD, TIFF)
      - Physical artworks (canvas, sculpture, installation)
      - Documentation photos
      - Process sketches and studies
      - Artist statements and concept notes
      - Exhibition documentation
  degradation:
    name: Style Drift
    synonyms:
      - style drift
      - vision decay
      - creative stagnation
      - technical inconsistency
      - loss of coherence
    description: The gradual erosion of creative vision, technical quality, or thematic coherence over time without sustained attention.
    sources:
      - Extended breaks from practice
      - Loss of clear artistic vision
      - Technical skills atrophy
      - Inconsistent review process
      - Absence of critical feedback
  verification:
    name: Critique
    synonyms:
      - critique
      - review
      - assessment
      - feedback
      - evaluation
    description: The process of evaluating creative work against artistic standards, personal vision, and external feedback to determine completion and quality.
    methods:
      - Peer critique sessions
      - Self-reflection against initial concept
      - Portfolio review with mentors
      - Exhibition acceptance
      - Audience feedback integration
      - Technical quality assessment
---

# Creative Domain Model

## Overview

This domain organizes work around projects called **Portfolio** (portfolio, collection, series, exhibition, body of work). The atomic unit of work is the **Artwork** (artwork, piece, composition, work, creation). Work progresses through phases: Concept → Sketch → Develop → Refine → Complete. Persistent outputs are **Artwork Files** (artwork files, portfolio pieces, creative outputs, deliverables). Over time, **Style Drift** (style drift, vision decay, creative stagnation, technical inconsistency, loss of coherence) can degrade. Work is verified through **Critique** (critique, review, assessment, feedback, evaluation).

## Universal Concepts

### project: Portfolio

**Domain terminology:** Portfolio

**Also known as:** portfolio, collection, series, exhibition, body of work

A cohesive collection of creative work unified by theme, medium, or narrative arc. Portfolios represent sustained creative exploration and often culminate in exhibitions or publications.

**Completion criteria:**
- Minimum number of completed pieces
- Thematic coherence across works
- Documentation and artist statement
- Presentation readiness

### unit: Artwork

**Domain terminology:** Artwork

**Also known as:** artwork, piece, composition, work, creation

The smallest atomic creative output that can be evaluated, presented, or published as a complete entity. Each artwork represents a single creative vision from conception to realization.

**Completion criteria:**
- Core concept or vision realized
- Technical execution meets artist's standards
- Documentation captured (process photos, notes)
- Presentation ready (framed, formatted, or installed)

### phase: Creative Cycle

**Domain terminology:** Creative Cycle

**Also known as:** cycle, stage, step

The iterative process through which creative work develops, from initial spark to final realization.

**Typical sequence:**
Concept → Sketch → Develop → Refine → Complete

### artifact: Artwork Files

**Domain terminology:** Artwork Files

**Also known as:** artwork files, portfolio pieces, creative outputs, deliverables

Tangible outputs of the creative process in various formats depending on medium and intended presentation.

**Formats:**
- Digital image files (RAW, PSD, TIFF)
- Physical artworks (canvas, sculpture, installation)
- Documentation photos
- Process sketches and studies
- Artist statements and concept notes
- Exhibition documentation

### degradation: Style Drift

**Domain terminology:** Style Drift

**Also known as:** style drift, vision decay, creative stagnation, technical inconsistency, loss of coherence

The gradual erosion of creative vision, technical quality, or thematic coherence over time without sustained attention.

**Sources/symptoms:**
- Extended breaks from practice
- Loss of clear artistic vision
- Technical skills atrophy
- Inconsistent review process
- Absence of critical feedback

### verification: Critique

**Domain terminology:** Critique

**Also known as:** critique, review, assessment, feedback, evaluation

The process of evaluating creative work against artistic standards, personal vision, and external feedback to determine completion and quality.

**Verification methods:**
- Peer critique sessions
- Self-reflection against initial concept
- Portfolio review with mentors
- Exhibition acceptance
- Audience feedback integration
- Technical quality assessment

## Typical Workflow

The typical Portfolio follows this sequence:

1. Concept
2. Sketch
3. Develop
4. Refine
5. Complete

---
schema: schema-domain-model/v1
domain: research
generatedAt: 2025-01-27T19:00:00Z
concepts:
  project:
    name: Market Research Study
    synonyms:
      - research study
      - market research
      - consumer insights project
      - investigation
      - analysis
    description: A structured investigation into market dynamics, consumer behavior, or competitive landscape to generate actionable insights. Market research studies combine multiple research activities to answer business questions and inform strategic decisions.
    completionCriteria:
      - Research objectives clearly defined
      - All data collection activities completed
      - Analysis performed with statistical rigor
      - Insights synthesized and documented
      - Recommendations delivered to stakeholders
  unit:
    name: Study Activity
    synonyms:
      - study
      - survey
      - focus group
      - interview
      - data collection
    description: The smallest discrete research activity that can be designed, executed, and analyzed as a complete unit. Each study activity contributes specific data or insights to the broader research investigation.
    completionCriteria:
      - Research instrument finalized (survey, discussion guide, etc.)
      - Data collection completed (sample size achieved)
      - Data cleaned and prepared for analysis
      - Initial findings documented
      - Results ready for integration
  phase:
    name: Research Phase
    synonyms:
      - phase
      - stage
      - research step
    description: The systematic progression through which research studies advance, from initial questions to actionable insights.
    ordering:
      - Hypothesis
      - Research Design
      - Data Collection
      - Analysis
      - Insights
  artifact:
    name: Research Deliverables
    synonyms:
      - research reports
      - presentations
      - data files
      - insight briefs
      - findings
    description: Tangible outputs of the research process containing data, analysis, insights, and recommendations.
    formats:
      - Research reports (executive summary, full report)
      - Presentation decks (stakeholder presentations)
      - Data files (raw data, coded datasets)
      - Analysis outputs (statistical models, charts, visualizations)
      - Insight briefs (actionable recommendations)
      - Methodology documentation
  degradation:
    name: Data Quality Issues
    synonyms:
      - data quality issues
      - sample bias
      - outdated findings
      - methodological drift
      - insight decay
    description: The erosion of research validity, data quality, or insight relevance over time due to methodological issues, sample problems, or changing market conditions.
    sources:
      - Sample bias or unrepresentative data
      - Outdated market information
      - Poor data collection practices
      - Inconsistent methodology
      - Changes in market conditions since study
      - Lack of proper documentation
  verification:
    name: Research Validation
    synonyms:
      - statistical validation
      - peer review
      - triangulation
      - quality assurance
      - methodology review
    description: The process of evaluating research quality, validity, and reliability through statistical testing, peer review, and cross-verification of findings.
    methods:
      - Statistical significance testing
      - Confidence interval analysis
      - Triangulation across data sources
      - Peer review of methodology
      - Stakeholder validation of insights
      - Replication studies
---

# Research Domain Model

## Overview

This domain organizes work around projects called **Market Research Study** (research study, market research, consumer insights project, investigation, analysis). The atomic unit of work is the **Study Activity** (study, survey, focus group, interview, data collection). Work progresses through phases: Hypothesis → Research Design → Data Collection → Analysis → Insights. Persistent outputs are **Research Deliverables** (research reports, presentations, data files, insight briefs, findings). Over time, **Data Quality Issues** (data quality issues, sample bias, outdated findings, methodological drift, insight decay) can degrade. Work is verified through **Research Validation** (statistical validation, peer review, triangulation, quality assurance, methodology review).

## Universal Concepts

### project: Market Research Study

**Domain terminology:** Market Research Study

**Also known as:** research study, market research, consumer insights project, investigation, analysis

A structured investigation into market dynamics, consumer behavior, or competitive landscape to generate actionable insights. Market research studies combine multiple research activities to answer business questions and inform strategic decisions.

**Completion criteria:**
- Research objectives clearly defined
- All data collection activities completed
- Analysis performed with statistical rigor
- Insights synthesized and documented
- Recommendations delivered to stakeholders

### unit: Study Activity

**Domain terminology:** Study Activity

**Also known as:** study, survey, focus group, interview, data collection

The smallest discrete research activity that can be designed, executed, and analyzed as a complete unit. Each study activity contributes specific data or insights to the broader research investigation.

**Completion criteria:**
- Research instrument finalized (survey, discussion guide, etc.)
- Data collection completed (sample size achieved)
- Data cleaned and prepared for analysis
- Initial findings documented
- Results ready for integration

### phase: Research Phase

**Domain terminology:** Research Phase

**Also known as:** phase, stage, research step

The systematic progression through which research studies advance, from initial questions to actionable insights.

**Typical sequence:**
Hypothesis → Research Design → Data Collection → Analysis → Insights

### artifact: Research Deliverables

**Domain terminology:** Research Deliverables

**Also known as:** research reports, presentations, data files, insight briefs, findings

Tangible outputs of the research process containing data, analysis, insights, and recommendations.

**Formats:**
- Research reports (executive summary, full report)
- Presentation decks (stakeholder presentations)
- Data files (raw data, coded datasets)
- Analysis outputs (statistical models, charts, visualizations)
- Insight briefs (actionable recommendations)
- Methodology documentation

### degradation: Data Quality Issues

**Domain terminology:** Data Quality Issues

**Also known as:** data quality issues, sample bias, outdated findings, methodological drift, insight decay

The erosion of research validity, data quality, or insight relevance over time due to methodological issues, sample problems, or changing market conditions.

**Sources/symptoms:**
- Sample bias or unrepresentative data
- Outdated market information
- Poor data collection practices
- Inconsistent methodology
- Changes in market conditions since study
- Lack of proper documentation

### verification: Research Validation

**Domain terminology:** Research Validation

**Also known as:** statistical validation, peer review, triangulation, quality assurance, methodology review

The process of evaluating research quality, validity, and reliability through statistical testing, peer review, and cross-verification of findings.

**Verification methods:**
- Statistical significance testing
- Confidence interval analysis
- Triangulation across data sources
- Peer review of methodology
- Stakeholder validation of insights
- Replication studies

## Typical Workflow

The typical Market Research Study follows this sequence:

1. Hypothesis
2. Research Design
3. Data Collection
4. Analysis
5. Insights

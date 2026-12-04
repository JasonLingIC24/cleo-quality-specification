# Cleo Quality Specification

Cleo Quality Specification transforms Jira requirements into reusable quality assets.

The platform parses Jira QA tickets, converts Gherkin into a canonical `TestSpecification`, and generates artefacts for manual testing, automation, and traceability.

---

# Overview

The primary goal of the platform is to establish a single source of truth for test design.

Rather than generating workbooks, feature files, and automation code independently, all outputs are derived from a shared `TestSpecification` contract.

```text
Jira
 ↓

ADF
 ↓

adfToText()
 ↓

parseGherkinText()
 ↓

parseJiraIssue()
 ↓

TestSpecification
 ↓
├── Feature Generator
├── Cypress Generator
├── Workbook Generator
└── Specification JSON Generator
```

---

# Key Principles

## Single Source of Truth

All parsers produce a:

```ts
TestSpecification;
```

All generators consume a:

```ts
TestSpecification;
```

This allows new generators and integrations to be added without changing Jira parsing or business rules.

---

## Asset Generation

The platform generates multiple testing artefacts from the same requirement source.

```text
One Requirement
       ↓
One TestSpecification
       ↓
Many Outputs
```

This ensures consistency between:

- Manual tests
- Automation tests
- Feature files
- Traceability records

---

# Prerequisites

## Software

The following tools must be installed:

| Tool               | Version                      |
| ------------------ | ---------------------------- |
| Node.js            | 22+                          |
| npm                | 10+                          |
| Git                | Latest                       |
| Jira Cloud Account | Required for Jira generation |

Verify installation:

```bash
node --version
npm --version
git --version
```

---

# Environment Variables

The Jira generator requires access to Jira Cloud.

Create a `.env` file in the repository root:

```env
ATLASSIAN_BASE_URL=https://cleosystems.atlassian.net

ATLASSIAN_EMAIL=your.name@cleo.net

ATLASSIAN_API_TOKEN=xxxxxxxxxxxxxxxx
```

## Generate a Jira API Token

1. Sign in to Atlassian.
2. Navigate to:

   https://id.atlassian.com/manage-profile/security/api-tokens

3. Create a new API token.
4. Copy the token value.
5. Add it to your `.env` file.

If using dotenv, uncomment the following line in:

```text
apps/qa-automation-cli/src/main.ts
```

```ts
import "dotenv/config";
```

---

# TestSpecification

`TestSpecification` is the canonical platform contract.

## Top-Level Model

```ts
export interface TestSpecification {
  schemaVersion: string;

  metadata: SpecificationMetadata;

  jiraKey: string;

  parentStoryKey?: string;

  summary: string;

  background?: string[];

  objective?: string;

  acceptanceCriteria: AcceptanceCriterion[];

  scenarios: Scenario[];
}
```

## Scenario Model

```ts
export interface Scenario {
  id: string;

  requirementId?: string;

  title: string;

  tags?: string[];

  preconditions: string[];

  actions: string[];

  expectedResults: string[];

  examples?: string[];
}
```

---

# Features

## Jira Integration

- Fetch Jira issues directly
- Convert Atlassian Document Format (ADF)
- Extract and parse Gherkin
- Build canonical specifications

## Cypress Automation Governance

- Automation inventory generation
- Coverage distribution analysis
- Standards validation
- Duplicate ID detection
- Governance scoring
- Governance trend reporting
- Confluence dashboard publication

### Supported Constructs

```gherkin
Feature:
Background:
Scenario:
Given:
When:
Then:
And:
Example:
```

---

## Manual Test Workbook Generation

Creates execution-ready Excel workbooks.

### Workbook Features

- One assertion per execution row
- Frozen panes
- Column filtering
- Dynamic row heights
- Hidden lookup sheets
- Result dropdowns
- Environment dropdowns
- Tester Notes column
- Evidence column
- Jira hyperlinks
- Rich-text Given / When / Then formatting

### Execution Statuses

```text
Not Run
Pass
Fail
N/A
```

### Environments

```text
Manual
Cypress
```

### Workbook Philosophy

The workbook is an execution tool, not a reporting tool.

Its primary purpose is to assist testers in executing and recording results.

Reporting, metrics, release readiness, and test plan tracking are handled separately by:

```text
cleo-quality-reporting
```

---

## Feature Generation

Generates standard Gherkin feature files.

Example:

```gherkin
Feature: Service Creation

Scenario: Create a Service

Given I am viewing a contract

When I create a service

Then the service is saved
```

---

## Cypress Generation

Generates Cypress BDD scaffolding.

Example structure:

```ts
describe("Feature", () => {
  describe("GIVEN ...", () => {
    context("WHEN ...", () => {
      it("THEN ...", () => {});
    });
  });
});
```

---

## Specification Generation

Generates a portable specification artefact.

Output:

```text
.specification.json
```

This file provides a durable representation of the requirement and generated testing model.

---

# Parsing Capabilities

## ADF Conversion

Converts Atlassian Document Format into plain text.

```ts
adfToText();
```

---

## Gherkin Parsing

Parses free-form Gherkin content.

```ts
parseGherkinText();
```

Supports:

```text
Feature
Background
Scenario
Given
When
Then
And
Example
```

---

## Jira Parsing

Builds a `TestSpecification` directly from a Jira issue.

```ts
parseJiraIssue();
```

---

## Scenario Title Cleanup

Automatically removes common execution markers.

### Input

```text
Scenario: Open the service creation form (PASS)
```

### Output

```json
{
  "title": "Open the service creation form"
}
```

Removed markers:

```text
(PASS)
(FAIL)

"PASS"
"FAIL"

'PASS'
'FAIL'
```

---

# Repository Structure

```text
cleo-quality-specification

apps/
└── qa-automation-cli

packages/
├── cleo-quality-specification-core
└── test-specification

output/
```

---

# Outputs

Running:

```bash
npm run jira EVA-2912
```

Produces:

```text
output/

EVA-2912.feature
EVA-2912.cy.ts
EVA-2912.specification.json
EVA-2912-manual-tests.xlsx
```

---

# Commands

## Generate From Jira

```bash
npm run jira EVA-2912
```

Fetches a Jira issue and generates all supported artefacts.

---

## Generate From Manual Ticket

```bash
npm run generate ticket.json
```

Generates artefacts from a manual QA ticket definition.

---

## Validate Manual Ticket

```bash
npm run validate ticket.json
```

Validates a manual QA ticket before generation.

---

## Generate Specification Only

```bash
npm run generate-spec ticket.json
```

Produces only:

```text
.specification.json
```

---

# Example Usage

## Generate From Jira

```bash
npm run jira EVA-2912
```

Expected output:

```text
✅ Generated artefacts for EVA-2912
📂 Output: ./output
```

Generated files:

```text
output/

EVA-2912.feature
EVA-2912.cy.ts
EVA-2912.specification.json
EVA-2912-manual-tests.xlsx
```

---

## Generate From Manual JSON

```bash
npm run generate examples/manual-ticket.json
```

Example input:

```json
{
  "jiraKey": "DEMO-1",
  "summary": "Create Service",
  "scenarios": [
    {
      "id": "TC-001",
      "title": "Create Service",
      "preconditions": ["Contract exists"],
      "actions": ["Create a new service"],
      "expectedResults": ["Service is saved"]
    }
  ]
}
```

---

## Validate Manual JSON

```bash
npm run validate examples/manual-ticket.json
```

Successful output:

```text
✅ Validation passed
```

---

## Generate Specification Only

```bash
npm run generate-spec examples/manual-ticket.json
```

Output:

```text
output/
└── DEMO-1.specification.json
```

---

# Workbook Example

Input:

```gherkin
Scenario: Create Service

Given I am viewing a contract

When I create a service

Then the service is saved

And the service appears in the list

And the service can be edited
```

Workbook output:

```text
Row 1
TC-001 | THEN service is saved

Row 2
       | AND service appears in the list

Row 3
       | AND service can be edited
```

Each assertion receives its own:

- Result
- Environment
- Tester Notes
- Evidence

This allows each expected outcome to be executed and recorded independently.

---

# Build

Install dependencies:

```bash
npm install
```

Build all workspaces:

```bash
npm run build
```

---

# Troubleshooting

## Build Fails After Package Renames

Perform a clean rebuild:

```bash
rm -rf node_modules

rm package-lock.json

find packages -name dist -type d -exec rm -rf {} +

npm install

npm run build
```

---

## Cannot Find Module Errors

Example:

```text
Cannot find module
'@cleo-quality-specification/test-specification'
```

Verify workspace resolution:

```bash
npm ls @cleo-quality-specification/test-specification
```

Expected:

```text
@cleo-quality-specification/test-specification@0.1.0
```

---

## Jira Authentication Failure

Example:

```text
ATLASSIAN_EMAIL is not configured
```

or

```text
401 Unauthorized
```

Verify:

```env
ATLASSIAN_BASE_URL
ATLASSIAN_EMAIL
ATLASSIAN_API_TOKEN
```

and confirm the API token is valid.

---

## Workbook Not Generated

Verify the solution builds successfully:

```bash
npm run build
```

before running:

```bash
npm run jira EVA-2912
```

Generated workbooks are written to:

```text
output/
```

and named:

```text
<JIRA-KEY>-manual-tests.xlsx
```

---

## Missing Scenarios In Generated Files

Ensure Jira content follows supported Gherkin syntax:

```gherkin
Scenario: Create Service

Given ...

When ...

Then ...
```

Supported keywords:

```text
Feature
Background
Scenario
Given
When
Then
And
Example
```

---

## Hidden Lookup Sheet Appears

The workbook contains a hidden worksheet:

```text
_lists
```

used for:

- Result dropdowns
- Environment dropdowns

It should not normally be edited.

---

## Row Heights Look Incorrect

ExcelJS cannot perfectly reproduce native Excel auto-fit behaviour.

If text wrapping appears inconsistent:

1. Save the workbook.
2. Open in Microsoft Excel.
3. Allow Excel to recalculate row heights.

The generated workbook uses a best-effort row height calculation designed for readability rather than pixel-perfect rendering.

---

# Development Workflow

Generate a specification:

```text
Jira
 ↓
TestSpecification
```

Generate assets:

```text
TestSpecification
 ↓

Feature File

Cypress Test

Workbook

Specification JSON
```

Review outputs and gather feedback from:

- Manual testers
- Automation engineers
- Product owners

before extending reporting or execution capabilities.

---

# Ecosystem

The platform is part of the wider quality engineering ecosystem.

```text
cleo-quality-specification
│
├─ Jira Parsing
├─ TestSpecification
├─ Workbook Generation
├─ Feature Generation
└─ Automation Generation

cleo-quality-reporting
│
├─ Test Plans
├─ Test Runs
├─ Release Reporting
├─ Quality Metrics
└─ Traceability Reporting

cleo-cypress-bdd
│
└─ Test Execution Framework

cleo-cypress-codemod
│
└─ AST Transformations
```

---

# Cypress Automation Governance

In addition to specification generation, the platform provides governance capabilities for existing Cypress automation estates.

The governance pipeline inventories, validates, measures, and reports on the health of a Cypress test suite.

```text
Cypress Estate
      ↓
Inventory
      ↓
Standards Validation
      ↓
Coverage Distribution
      ↓
Governance Score
      ↓
Trend Analysis
      ↓
Confluence Dashboard
```

## Objectives

The governance model provides visibility into:

- What automated tests exist
- Which application areas are covered
- Whether automation standards are being followed
- Duplicate test identifiers
- Estate growth trends over time
- Automation governance health

---

## Inventory

Generate an inventory of all governed Cypress tests:

```bash
npm run inventory-cypress -- <cypress-root>
```

Generated artefacts:

```text
output/

cypress-inventory.json

cypress-test-distribution.json

cypress-inventory-validation.json
```

Inventory captures:

- Test identifiers
- Domain classifications
- Coverage distribution
- Governance metadata

---

## Standards Validation

Validate governance standards across the entire Cypress estate:

```bash
npm run validate-cypress -- <cypress-root>
```

Validation checks:

- Missing test identifiers
- Missing feature wrappers
- Missing tag configuration
- Duplicate identifiers

Example:

```text
Cypress Standards Report

Spec Files: 90
Tests: 716

Duplicate IDs: 0

✅ Cypress standards validation passed
```

Validation failures return:

```text
process.exit(1)
```

allowing governance standards to be enforced in CI/CD pipelines.

---

## Coverage Distribution

Coverage distribution is derived from the Cypress directory structure.

Example:

```text
patients
├── about
├── registration
├── meds
├── timeline
```

Output:

```json
{
  "domain": "patients",
  "subdomain": "meds",
  "tests": 181
}
```

Coverage areas are automatically sorted by test count to highlight where automation effort is concentrated.

---

## Governance Reporting

The platform generates consolidated governance artefacts:

```text
output/

cypress-governance-summary.json

cypress-governance-history.json

cypress-governance-trend.json

cypress-governance-report.json

governance-dashboard.md
```

### Governance Summary

Provides:

- Spec file count
- Test count
- Coverage area count
- Duplicate identifier count
- Governance score

Example:

```json
{
  "specFiles": 90,
  "tests": 716,
  "coverageAreas": 20,
  "score": 100
}
```

### Governance History

Tracks governance state over time.

Example:

```json
[
  {
    "generatedAt": "2026-11-30T12:53:22.495Z",
    "tests": 716,
    "score": 100
  }
]
```

A rolling history of up to 365 executions is retained.

### Governance Trend Analysis

Compares the latest governance execution with the previous execution.

Example:

```json
{
  "tests": {
    "current": 716,
    "previous": 702,
    "delta": 14
  }
}
```

Metrics include:

- Tests
- Spec files
- Coverage areas
- Governance score

### Consolidated Governance Report

A single report aggregates all governance outputs:

```text
output/cypress-governance-report.json
```

Structure:

```json
{
  "summary": {},
  "trend": {},
  "validation": {},
  "distribution": []
}
```

This report acts as the primary data source for dashboards and integrations.

---

# Governance Dashboard

The platform generates a consolidated automation governance dashboard that can be reviewed locally or published directly to Confluence.

The dashboard is derived from:

```text
output/cypress-governance-report.json
```

which acts as the canonical governance reporting contract.

```text
Cypress Estate
      ↓
Inventory
      ↓
Validation
      ↓
Coverage Analysis
      ↓
Governance Report
      ↓
Governance Dashboard
      ↓
Confluence
```

---

## Dashboard Sections

### Executive Summary

Provides a high-level overview of the automation estate.

Key metrics include:

- Governance Score
- Spec File Count
- Governed ID Count
- Coverage Area Count
- Validation Compliance

This section is intended to provide a quick assessment of automation health and governance maturity.

---

### Trend

Compares the latest governance execution with the previous recorded baseline.

Metrics include:

- Governed ID Growth
- Coverage Area Growth
- Governance Score Change

Trend reporting helps identify automation growth, governance improvements, and unexpected reductions in estate coverage.

---

### Coverage Distribution

Displays automation coverage by application area.

Example:

```text
patients/meds             181
serviceProvider           111
users                      86
reports                    60
```

Coverage Distribution highlights where automation effort is currently concentrated and helps identify areas that may require additional investment.

---

### Domain Analytics

Groups governed tests by business domain.

Example:

```text
patients
users
reports
serviceProvider
```

This provides visibility into how automation is distributed across the product and supports conversations around quality ownership, coverage strategy, and risk management.

---

### Suite Analytics

Groups governed tests by execution suite.

Example:

```text
nightly
```

Suite analytics help teams understand execution scope, optimise pipeline design, and determine which tests contribute to release confidence.

---

### Modifier Analytics

Reports the operational state of governed tests.

Example:

```text
normal
skip
only
```

Modifier Analytics helps identify disabled or focused tests that may impact execution behaviour or estate health.

---

### Skipped Tests

Provides visibility into governed tests that are currently excluded from execution.

For each skipped test the dashboard records:

- Test ID
- Feature Name
- Spec File

Skipped test reporting helps teams track technical debt and understand known gaps in automation coverage.

---

### Validation Status

Reports compliance with established Cypress governance standards.

Validation checks include:

- Unique Test IDs
- Feature Wrappers
- Tag Configuration
- Duplicate Detection

A fully compliant estate improves traceability, reporting accuracy, maintainability, and governance confidence.

---

# Discovery & Query Capability

The governance report includes a classification engine that allows the automation estate to be explored by domain, suite, and execution modifier.

These commands provide on-demand reports and export results to CSV for analysis in Excel, Confluence, or other reporting platforms.

---

## List Available Classifications

Display all discovered domains, suites, and modifiers together with governed ID counts and estate coverage percentages.

```bash
npm run list-classifications
```

Example:

```text
Domains
-------

patients: 376 (52.37%)
serviceProvider: 111 (15.46%)
users: 86 (11.98%)

Suites
------

nightly: 566 (78.83%)

Modifiers
---------

normal: 716 (99.72%)
skip: 2 (0.28%)
```

---

## Query a Single Classification

List all governed tests belonging to a specific classification:

```bash
npm run list-tests patients

npm run list-tests nightly

npm run list-tests skip
```

Example output:

```text
Classifications: patients

Matching Tests: 376 (52.37%)

CSV: output/patients.csv
```

Generated CSV structure:

```csv
Id,Feature,Title,File

PAT-A-TC-01,About Patient,...
PAT-A-TC-02,About Patient,...
```

---

## Query Multiple Classifications

Combine classifications to identify intersecting test populations.

Example:

```bash
npm run list-tests patients nightly
```

Returns:

```text
All patient-domain tests that participate in the nightly execution suite.
```

Generated output:

```text
output/patients-nightly.csv
```

Additional examples:

```bash
npm run list-tests patients skip
```

Returns:

```text
Patient-domain tests currently excluded from execution.
```

```bash
npm run list-tests users nightly
```

Returns:

```text
User-management tests executed in the nightly suite.
```

```bash
npm run list-tests reports nightly
```

Returns:

```text
Reporting tests executed during nightly runs.
```

---

## CSV Exports

Query commands automatically generate CSV exports containing:

- Test ID
- Feature Name
- Test Title
- Spec File Path

Example:

```text
output/patients.csv

output/nightly.csv

output/patients-nightly.csv

output/skip.csv
```

The exports are sorted to improve readability and can be shared directly with stakeholders or attached to governance reviews.

---

## Confluence Publication

Publish the dashboard directly to Confluence:

```bash
npm run publish-confluence
```

The dashboard is published to:

```text
Cypress Automation Governance Dashboard
```

and provides stakeholders with a live view of automation health, coverage, classification, governance compliance, and estate growth trends without requiring direct access to the repository.

---

## Application Map

Display the approved application hierarchy used by governance validation and classification.

```bash
npm run list-application-map
```

Example:

```text
serviceProvider
 ├─ configuration
 ├─ contracts-services
 ├─ locations
 ├─ organisation
 ├─ roles
 ├─ sla
 └─ users

reports
 ├─ cases
 ├─ encounters
 ├─ patients
 └─ users
```

The application map acts as the authoritative source of valid Domain and Subdomain values and is used during specification validation, workbook generation, feature generation, Cypress generation, and governance reporting.

# Next Steps & Suggestions

The following enhancements have been identified as future roadmap items.

They are intentionally separated from the current implementation to preserve a stable governance baseline.

## CI/CD Enforcement

Run governance validation during pull requests.

Example:

```yaml
- npm run validate-cypress
```

Fail builds when:

- Duplicate IDs are introduced
- Test IDs are missing
- Feature wrappers are missing
- Required tags are missing

This prevents governance regression.

---

## Changed File Validation

Introduce:

```bash
npm run validate-cypress-changed
```

to validate only modified spec files.

Benefits:

- Faster execution
- Better developer feedback
- Suitable for pull request pipelines

---

## Coverage Gap Analysis

Introduce an application coverage model:

```json
{
  "patients": ["about", "meds", "registration"]
}
```

Compare:

```text
Expected Areas
```

against:

```text
Covered Areas
```

to identify untested functionality.

---

## Governance Trend Visualisation

Generate:

- Test growth charts
- Coverage growth charts
- Governance score history

for publication to Confluence dashboards.

---

## Automation Quality Metrics

Expand governance reporting with metrics such as:

- Average tests per area
- Largest automation domains
- Orphaned test identifiers
- Unused domain classifications
- Historical growth rates

---

## Specification Governance Integration

Combine:

```text
Specification Generation
```

and

```text
Cypress Governance
```

into a unified quality model.

Potential future metrics:

```text
Specified Assertions

Automated Assertions

Automation Coverage %

Manual Coverage %
```

This would provide end-to-end visibility from requirements through implementation.

---

## PR Governance Reporting

Publish validation results directly into pull requests.

Example:

```text
✅ Governance Score: 100%

✅ Duplicate IDs: 0

✅ Missing IDs: 0
```

Giving developers immediate feedback during review.

---

## Dashboard Enhancements

Future dashboard improvements:

- Colour-coded governance scores
- Trend indicators
- Coverage heatmaps
- Domain ownership reporting
- Executive summary sections

---

## Confluence Dashboard Evolution

Future dashboard enhancements may include:

- Historical trends
- Interactive coverage views
- Governance scorecards
- Release readiness indicators
- Quality objectives and targets
- Automation ownership mapping

# Future Direction

The long-term objective is to establish `TestSpecification` as the central quality engineering contract.

```text
Requirements
 ↓

TestSpecification
 ↓
├── Manual Testing
├── Automation
├── Reporting
├── Traceability
└── Test Planning
```

By separating test design from execution and reporting, quality assets remain reusable, traceable, and consistent across the entire testing lifecycle.

---

# Support

When reporting issues, include:

- Jira ticket number
- Generated artefact type
- Error message
- Stack trace (if available)
- Sample Gherkin content

This significantly reduces investigation time and helps reproduce issues quickly.

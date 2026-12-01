import type { CypressGovernanceReport } from "../models/CypressGovernanceReport.js";

export function generateGovernanceDashboard(
  report: CypressGovernanceReport,
): string {
  const topAreas = report.distribution
    .slice(0, 10)
    .map((area) => {
      const name = area.subdomain
        ? `${area.domain}/${area.subdomain}`
        : area.domain;

      return `| ${name} | ${area.tests} |`;
    })
    .join("\n");

  return `# Cypress Automation Governance Dashboard

## Governance Summary

| Metric | Value |
|---------|---------:|
| Governance Score | ${report.summary.score}% |
| Spec Files | ${report.summary.specFiles} |
| Tests | ${report.summary.tests} |
| Coverage Areas | ${report.summary.coverageAreas} |
| Duplicate IDs | ${report.summary.duplicateIds} |
| Missing IDs | ${report.summary.missingIds} |
| Missing Feature Wrappers | ${report.summary.missingFeatureWrappers} |
| Missing Tags Blocks | ${report.summary.missingTagsBlocks} |

## Trend

| Metric | Current | Delta |
|---------|---------:|---------:|
| Tests | ${report.trend.tests.current} | ${report.trend.tests.delta >= 0 ? "+" : ""}${report.trend.tests.delta} |
| Coverage Areas | ${report.trend.coverageAreas.current} | ${report.trend.coverageAreas.delta >= 0 ? "+" : ""}${report.trend.coverageAreas.delta} |
| Governance Score | ${report.trend.score.current}% | ${report.trend.score.delta >= 0 ? "+" : ""}${report.trend.score.delta} |

## Top Coverage Areas

| Area | Tests |
|---------|---------:|
${topAreas}
`;
}

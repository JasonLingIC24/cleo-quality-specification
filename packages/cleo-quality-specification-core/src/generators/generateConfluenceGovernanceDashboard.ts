import type { CypressGovernanceReport } from "../models/CypressGovernanceReport.js";
import type { CypressTagClassification } from "../models/CypressTagSummary.js";
import { loadApplicationMap } from "../config/loadApplicationMap.js";
import type { ApplicationMap } from "../models/ApplicationMap.js";

function buildPercentage(count: number, total: number): string {
  return ((count / total) * 100).toFixed(2);
}

function buildTagTable(
  title: string,
  description: string,
  classifications: Record<string, CypressTagClassification>,
  totalGovernedIds: number,
): string {
  const rows = Object.entries(classifications)
    .sort(([, a], [, b]) => b.count - a.count)
    .map(
      ([name, value]) => `
        <tr>
          <td>${name}</td>
          <td>${value.count}</td>
          <td>${buildPercentage(value.count, totalGovernedIds)}%</td>
        </tr>
      `,
    )
    .join("");

  return `
  <h2>${title}</h2>

  <p>${description}</p>

  <table>
    <tbody>
      <tr>
        <th>Name</th>
        <th>Governed IDs</th>
        <th>Coverage</th>
      </tr>

      ${rows}

    </tbody>
  </table>
  <hr />
`;
}

function buildCoverageGapSection(report: CypressGovernanceReport): string {
  const analysis = report.coverageGapAnalysis;

  const rows = analysis.entries
    .sort((a, b) => {
      const domainComparison = a.domain.localeCompare(b.domain);

      if (domainComparison !== 0) {
        return domainComparison;
      }

      return (a.subdomain ?? "").localeCompare(b.subdomain ?? "");
    })
    .map(
      (entry) => `
        <tr>
          <td>${entry.domain}</td>
          <td>${entry.subdomain ?? "Root Domain"}</td>
          <td>${entry.testCount}</td>
          <td>${entry.covered ? "✅ Covered" : "❌ Missing"}</td>
        </tr>
      `,
    )
    .join("");

  return `
    <h2>Coverage Gap Analysis</h2>
    <p>Coverage Gap Analysis compares the approved Application Coverage Map against the current Cypress automation inventory. It highlights areas of the application that currently have test coverage and identifies any gaps requiring future automation investment.</p>

    <table>
      <tbody>
        <tr>
          <th>Metric</th>
          <th>Value</th>
        </tr>

        <tr>
          <td>Total Areas</td>
          <td>${analysis.totalAreas}</td>
        </tr>

        <tr>
          <td>Covered Areas</td>
          <td>${analysis.coveredAreas}</td>
        </tr>

        <tr>
          <td>Coverage Gaps</td>
          <td>${analysis.uncoveredAreas}</td>
        </tr>

        <tr>
          <td>Coverage Percentage</td>
          <td>${analysis.coveragePercentage}%</td>
        </tr>

        <tr>
          <td>Coverage Status</td>
          <td>${analysis.uncoveredAreas === 0 ? "✅ Full Coverage" : "⚠️ Coverage Gaps Present"}</td>
        </tr>
      </tbody>
    </table>

    <table>
      <tbody>
        <tr>
          <th>Domain</th>
          <th>Subdomain</th>
          <th>Governed IDs</th>
          <th>Status</th>
        </tr>

        ${rows}

      </tbody>
    </table>
    <hr />
  `;
}

export function generateConfluenceGovernanceDashboard(
  report: CypressGovernanceReport,
): string {
  const applicationMap = loadApplicationMap();

  const totalGovernedIds = report.summary.governedIds;

  const topCoverageAreas = report.distribution
    .slice(0, 10)
    .map((area) => {
      const name = area.subdomain
        ? `${area.domain}/${area.subdomain}`
        : area.domain;

      return `
          <tr>
            <td>${name}</td>
            <td>${area.tests}</td>
          </tr>
        `;
    })
    .join("");

  const skippedTests = report.tagSummary.modifiers.skip?.tests ?? [];

  const skippedRows =
    skippedTests.length > 0
      ? skippedTests
          .map(
            (test) => `
              <tr>
                <td>${test.id}</td>
                <td>${test.feature}</td>
                <td>${test.file}</td>
              </tr>
            `,
          )
          .join("")
      : `
          <tr>
            <td colspan="3">
              No skipped tests
            </td>
          </tr>
        `;

  return `
<p>
This dashboard provides a consolidated view of the Cypress automation estate. It combines governance validation, coverage analysis, test classification, and historical trend reporting to help engineering teams understand automation health, monitor growth, and maintain consistency across the test portfolio.
</p>
<p>
Last Updated: <strong>${formatDate(new Date())}</strong>
</p>
<hr />
<h2>Executive Summary</h2>
<p>The Executive Summary provides a high-level view of the overall automation estate. It highlights the current governance score, total governed test inventory, coverage breadth, and validation health. This section is intended for stakeholders who need a quick assessment of automation quality without reviewing detailed coverage or trend information.</p>
<table>
  <tbody>

    <tr>
      <th>Metric</th>
      <th>Value</th>
    </tr>

    <tr>
      <td>Governance Score</td>
      <td>${report.summary.score}%</td>
    </tr>

    <tr>
      <td>Spec Files</td>
      <td>${report.summary.specFiles}</td>
    </tr>

    <tr>
      <td>Governed IDs</td>
      <td>${report.summary.governedIds}</td>
    </tr>

    <tr>
      <td>Coverage Areas</td>
      <td>${report.summary.coverageAreas}</td>
    </tr>

    <tr>
      <td>Duplicate IDs</td>
      <td>${report.summary.duplicateIds}</td>
    </tr>

    <tr>
      <td>Missing IDs</td>
      <td>${report.summary.missingIds}</td>
    </tr>

    <tr>
      <td>Missing Feature Wrappers</td>
      <td>${report.summary.missingFeatureWrappers}</td>
    </tr>

    <tr>
      <td>Missing Tags Blocks</td>
      <td>${report.summary.missingTagsBlocks}</td>
    </tr>

  </tbody>
</table>
<hr />
<h2>Trend</h2>
<p>Trend metrics compare the latest governance execution with the previous baseline. This helps identify estate growth, governance improvements, and coverage expansion over time. Positive trends typically indicate increased automation coverage, while sudden decreases may highlight removed tests, classification changes, or governance regressions.</p>
<table>
  <tbody>

    <tr>
      <th>Metric</th>
      <th>Current</th>
      <th>Delta</th>
    </tr>

    <tr>
      <td>Governed IDs</td>
      <td>${report.trend.governedIds.current}</td>
      <td>${
        report.trend.governedIds.delta >= 0 ? "+" : ""
      }${report.trend.governedIds.delta}</td>
    </tr>

    <tr>
      <td>Coverage Areas</td>
      <td>${report.trend.coverageAreas.current}</td>
      <td>${
        report.trend.coverageAreas.delta >= 0 ? "+" : ""
      }${report.trend.coverageAreas.delta}</td>
    </tr>

    <tr>
      <td>Governance Score</td>
      <td>${report.trend.score.current}%</td>
      <td>${
        report.trend.score.delta >= 0 ? "+" : ""
      }${report.trend.score.delta}</td>
    </tr>

  </tbody>
</table>
<hr />
<h2>Coverage Distribution</h2>
<p>Coverage Distribution shows where automated testing effort is concentrated across the application. Areas with the highest governed test counts represent the most heavily automated capabilities, while areas with lower coverage may highlight opportunities for additional automation investment.</p>
<table>
  <tbody>

    <tr>
      <th>Area</th>
      <th>Governed IDs</th>
    </tr>

    ${topCoverageAreas}

  </tbody>
</table>
<hr />
${buildTagTable(
  "Domain Analytics",
  "Domain Analytics groups governed tests by business area and provides visibility into how automation is distributed across the product. This helps identify which functional domains receive the greatest test coverage and supports conversations around quality ownership, risk management, and coverage strategy.",
  report.tagSummary.domains,
  totalGovernedIds,
)}

${buildTagTable(
  "Suite Analytics",
  "Suite Analytics provides insight into how tests are organised across execution suites such as nightly, smoke, and regression. Understanding suite composition helps teams evaluate execution balance, optimise pipeline performance, and determine which tests contribute to release confidence.",
  report.tagSummary.suites,
  totalGovernedIds,
)}

${buildApplicationMapSection(applicationMap)}

${buildCoverageGapSection(report)}

${buildTagTable(
  "Modifier Analytics",
  "Modifier Analytics highlights the operational state of governed tests. It identifies active, skipped, and focused test definitions, providing visibility into tests that are temporarily disabled, under investigation, or potentially configured in a way that could affect execution behaviour.",
  report.tagSummary.modifiers,
  totalGovernedIds,
)}

<h2>Skipped Tests</h2>
<p>Skipped Tests represent governed test cases that are currently excluded from execution. Reviewing skipped tests regularly helps teams understand known automation gaps, assess technical debt, and determine whether disabled scenarios should be restored, replaced, or formally retired.</p>
<table>
  <tbody>

    <tr>
      <th>ID</th>
      <th>Feature</th>
      <th>File</th>
    </tr>

    ${skippedRows}

  </tbody>
</table>
<hr /><h2>Validation Status</h2>
<p>Validation Status reports compliance with the established Cypress governance standards. It verifies the presence of unique test identifiers, feature wrappers, tagging conventions, and duplicate detection rules. A fully compliant estate improves traceability, reporting accuracy, and long-term maintainability.</p>
<table>
  <tbody>

    <tr>
      <th>Check</th>
      <th>Status</th>
    </tr>

    <tr>
      <td>Missing IDs</td>
      <td>${report.validation.missingIds.length === 0 ? "PASS" : "FAIL"}</td>
    </tr>

    <tr>
      <td>Missing Feature Wrappers</td>
      <td>${
        report.validation.missingFeatureWrappers.length === 0 ? "PASS" : "FAIL"
      }</td>
    </tr>

    <tr>
      <td>Missing Tags Blocks</td>
      <td>${
        report.validation.missingTagsBlocks.length === 0 ? "PASS" : "FAIL"
      }</td>
    </tr>

    <tr>
      <td>Duplicate IDs</td>
      <td>${report.validation.duplicateIds.length === 0 ? "PASS" : "FAIL"}</td>
    </tr>

  </tbody>
</table>
`;
}

// ${formatDate(new Date())}
function formatDate(date: Date): string {
  return date.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
  });
}
function buildApplicationMapSection(applicationMap: ApplicationMap): string {
  const domains = Object.entries(applicationMap)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(
      ([domain, subdomains]) => `
        <h3>${domain}</h3>

        <ul>
          ${
            subdomains.length > 0
              ? subdomains
                  .sort()
                  .map((subdomain) => `<li>${subdomain}</li>`)
                  .join("")
              : "<li>Root domain only</li>"
          }
        </ul>
      `,
    )
    .join("");

  return `
    <h2>Application Coverage Map</h2>
    <p>The application map represents the approved Domain and Subdomain hierarchy used throughout governance validation, specification generation, workbook generation, Cypress generation and automation reporting.</p>
    ${domains}
    <hr />
  `;
}

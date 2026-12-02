import type { CypressGovernanceReport } from "../models/CypressGovernanceReport.js";

export function generateConfluenceGovernanceDashboard(
  report: CypressGovernanceReport,
): string {
  const coverageRows = report.distribution
    .slice(0, 20)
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

  return `
<h1>Cypress Automation Governance Dashboard</h1>

<p>
Last Updated:
<strong>${formatDate(new Date())}</strong>
</p>

<h2>Governance Summary</h2>

<table>
  <tbody>
    <tr><th>Metric</th><th>Value</th></tr>

    <tr>
      <td>Governance Score</td>
      <td>${report.summary.score}%</td>
    </tr>

    <tr>
      <td>Spec Files</td>
      <td>${report.summary.specFiles}</td>
    </tr>

    <tr>
      <td>Tests</td>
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
  </tbody>
</table>

<h2>Trend</h2>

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
      <td>${report.trend.governedIds.delta}</td>
    </tr>

    <tr>
      <td>Coverage Areas</td>
      <td>${report.trend.coverageAreas.current}</td>
      <td>${report.trend.coverageAreas.delta}</td>
    </tr>

    <tr>
      <td>Governance Score</td>
      <td>${report.trend.score.current}%</td>
      <td>${report.trend.score.delta}</td>
    </tr>
  </tbody>
</table>

<h2>Coverage Distribution</h2>

<table>
  <tbody>
    <tr>
      <th>Area</th>
      <th>Tests</th>
    </tr>

    ${coverageRows}

  </tbody>
</table>
`;
}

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

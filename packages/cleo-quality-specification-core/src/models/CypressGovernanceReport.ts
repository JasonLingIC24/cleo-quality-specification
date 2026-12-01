import type { CypressCoverageEntry } from "./CypressCoverageEntry.js";
import type { CypressGovernanceSummary } from "./CypressGovernanceSummary.js";
import type { CypressGovernanceTrend } from "./CypressGovernanceTrend.js";
import type { CypressStandardsValidationResult } from "./CypressStandardsValidationResult.js";

export interface CypressGovernanceReport {
  summary: CypressGovernanceSummary;

  trend: CypressGovernanceTrend;

  validation: CypressStandardsValidationResult;

  distribution: CypressCoverageEntry[];
}

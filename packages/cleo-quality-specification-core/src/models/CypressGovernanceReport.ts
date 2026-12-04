import type { CoverageGapAnalysis } from "./CoverageGapAnalysis.js";
import type { CypressCoverageEntry } from "./CypressCoverageEntry.js";
import type { CypressGovernanceSummary } from "./CypressGovernanceSummary.js";
import type { CypressGovernanceTrend } from "./CypressGovernanceTrend.js";
import type { CypressStandardsValidationResult } from "./CypressStandardsValidationResult.js";
import type { CypressTagSummary } from "./CypressTagSummary.js";

export interface CypressGovernanceReport {
  summary: CypressGovernanceSummary;

  trend: CypressGovernanceTrend;

  validation: CypressStandardsValidationResult;

  distribution: CypressCoverageEntry[];

  tagSummary: CypressTagSummary;

  coverageGapAnalysis: CoverageGapAnalysis;
}

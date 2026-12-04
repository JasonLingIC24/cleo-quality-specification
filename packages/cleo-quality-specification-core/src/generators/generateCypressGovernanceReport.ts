import type { CypressCoverageEntry } from "../models/CypressCoverageEntry.js";
import type { CypressGovernanceReport } from "../models/CypressGovernanceReport.js";
import type { CypressGovernanceSummary } from "../models/CypressGovernanceSummary.js";
import type { CypressGovernanceTrend } from "../models/CypressGovernanceTrend.js";
import type { CypressStandardsValidationResult } from "../models/CypressStandardsValidationResult.js";
import type { CypressTagSummary } from "../models/CypressTagSummary.js";
import type { CoverageGapAnalysis } from "../models/CoverageGapAnalysis.js";

export function generateCypressGovernanceReport(
  summary: CypressGovernanceSummary,
  trend: CypressGovernanceTrend,
  validation: CypressStandardsValidationResult,
  distribution: CypressCoverageEntry[],
  tagSummary: CypressTagSummary,
  coverageGapAnalysis: CoverageGapAnalysis,
): CypressGovernanceReport {
  return {
    summary,
    trend,
    validation,
    distribution,
    tagSummary,
    coverageGapAnalysis,
  };
}

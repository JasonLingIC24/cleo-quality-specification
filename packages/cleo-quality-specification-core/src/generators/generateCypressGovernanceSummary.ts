import type { CypressCoverageEntry } from "../models/CypressCoverageEntry.js";
import type { CypressGovernanceSummary } from "../models/CypressGovernanceSummary.js";
import type { CypressStandardsValidationResult } from "../models/CypressStandardsValidationResult.js";

export function generateCypressGovernanceSummary(
  validation: CypressStandardsValidationResult,
  coverage: CypressCoverageEntry[],
): CypressGovernanceSummary {
  const violations =
    validation.duplicateIds.length +
    validation.missingIds.length +
    validation.missingFeatureWrappers.length +
    validation.missingTagsBlocks.length;

  const score =
    validation.governedIds === 0
      ? 100
      : Math.max(
          0,
          Number(((1 - violations / validation.governedIds) * 100).toFixed(2)),
        );

  return {
    specFiles: validation.specFiles,

    governedIds: validation.governedIds,

    coverageAreas: coverage.length,

    duplicateIds: validation.duplicateIds.length,

    missingIds: validation.missingIds.length,

    missingFeatureWrappers: validation.missingFeatureWrappers.length,

    missingTagsBlocks: validation.missingTagsBlocks.length,

    score,
  };
}

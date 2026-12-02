export interface CypressGovernanceSummary {
  specFiles: number;

  governedIds: number;

  coverageAreas: number;

  duplicateIds: number;

  missingIds: number;

  missingFeatureWrappers: number;

  missingTagsBlocks: number;

  score: number;
}

export interface CypressGovernanceSummary {
  specFiles: number;

  tests: number;

  coverageAreas: number;

  duplicateIds: number;

  missingIds: number;

  missingFeatureWrappers: number;

  missingTagsBlocks: number;

  score: number;
}

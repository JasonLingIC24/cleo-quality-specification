export interface CypressGovernanceHistoryEntry {
  generatedAt: string;

  score: number;

  specFiles: number;

  tests: number;

  coverageAreas: number;

  duplicateIds: number;

  missingIds: number;

  missingFeatureWrappers: number;

  missingTagsBlocks: number;
}

export interface CypressGovernanceHistoryEntry {
  generatedAt: string;

  score: number;

  specFiles: number;

  governedIds: number;

  coverageAreas: number;

  duplicateIds: number;

  missingIds: number;

  missingFeatureWrappers: number;

  missingTagsBlocks: number;
}

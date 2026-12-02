export interface CypressStandardsValidationResult {
  specFiles: number;

  governedIds: number;

  missingIds: {
    file: string;
  }[];

  missingFeatureWrappers: {
    file: string;
  }[];

  missingTagsBlocks: {
    file: string;
  }[];

  duplicateIds: {
    id: string;
    files: string[];
  }[];
}

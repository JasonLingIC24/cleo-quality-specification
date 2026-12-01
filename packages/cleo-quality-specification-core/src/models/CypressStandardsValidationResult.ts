export interface CypressStandardsValidationResult {
  specFiles: number;

  tests: number;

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

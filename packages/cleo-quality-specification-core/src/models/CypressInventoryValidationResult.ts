export interface CypressInventoryValidationResult {
  totalTests: number;

  missingDomainTags: number;

  missingSuiteTags: number;

  missingDomainTagFiles: string[];

  missingSuiteTagFiles: string[];

  duplicateIds: {
    id: string;
    files: string[];
  }[];

  invalidTests: string[];
}

import type { CypressInventoryEntry } from "../models/CypressInventoryEntry.js";
import type { CypressInventoryValidationResult } from "../models/CypressInventoryValidationResult.js";

export function validateCypressInventory(
  inventory: CypressInventoryEntry[],
): CypressInventoryValidationResult {
  const invalidTests: string[] = [];
  const ids = new Map<string, Set<string>>();

  let missingDomainTags = 0;
  let missingSuiteTags = 0;

  const missingDomainTagFiles = new Set<string>();
  const missingSuiteTagFiles = new Set<string>();

  for (const test of inventory) {
    if (!ids.has(test.id)) {
      ids.set(test.id, new Set<string>());
    }

    ids.get(test.id)?.add(test.file);

    if (!test.domain) {
      missingDomainTags++;

      missingDomainTagFiles.add(test.file);

      invalidTests.push(`${test.file} :: ${test.id} :: missing domain tag`);
    }

    if (!test.suite) {
      missingSuiteTags++;

      missingSuiteTagFiles.add(test.file);

      invalidTests.push(`${test.file} :: ${test.id} :: missing suite tag`);
    }
  }

  const duplicateIds = [...ids.entries()]
    .filter(([, files]) => files.size > 1)
    .map(([id, files]) => ({
      id,
      files: [...files].sort(),
    }))
    .sort((a, b) => a.id.localeCompare(b.id));

  return {
    totalTests: inventory.length,

    missingDomainTags,
    missingSuiteTags,

    missingDomainTagFiles: [...missingDomainTagFiles].sort(),

    missingSuiteTagFiles: [...missingSuiteTagFiles].sort(),

    duplicateIds,

    invalidTests,
  };
}

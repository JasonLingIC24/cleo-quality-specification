import fs from "fs";

import type { CypressStandardsValidationResult } from "../models/CypressStandardsValidationResult.js";

export function validateCypressStandards(
  specFiles: string[],
): CypressStandardsValidationResult {
  const missingIds: { file: string }[] = [];

  const missingFeatureWrappers: { file: string }[] = [];

  const missingTagsBlocks: { file: string }[] = [];

  const idMap = new Map<string, Set<string>>();

  let governedIds = 0;

  for (const file of specFiles) {
    const content = fs.readFileSync(file, "utf8");

    //
    // Feature wrapper
    //

    if (!content.includes("Feature:")) {
      missingFeatureWrappers.push({
        file,
      });
    }

    //
    // Tags block
    //

    if (!content.includes("tags:") && !content.includes("tags :")) {
      missingTagsBlocks.push({
        file,
      });
    }

    //
    // Test case IDs
    //

    const testRegex = /it(?:(\.skip|\.only))?\s*\(\s*[`'"]\[([A-Z0-9-]+)\]/g;

    let match: RegExpExecArray | null;

    let fileHasIds = false;

    while ((match = testRegex.exec(content)) !== null) {
      fileHasIds = true;

      governedIds++;

      const id = match[2];

      if (!idMap.has(id)) {
        idMap.set(id, new Set<string>());
      }

      idMap.get(id)?.add(file);
    }

    if (!fileHasIds) {
      missingIds.push({
        file,
      });
    }
  }

  const duplicateIds = [...idMap.entries()]
    .filter(([, files]) => files.size > 1)
    .map(([id, files]) => ({
      id,
      files: [...files].sort(),
    }))
    .sort((a, b) => a.id.localeCompare(b.id));

  return {
    specFiles: specFiles.length,

    governedIds,

    missingIds,

    missingFeatureWrappers,

    missingTagsBlocks,

    duplicateIds,
  };
}

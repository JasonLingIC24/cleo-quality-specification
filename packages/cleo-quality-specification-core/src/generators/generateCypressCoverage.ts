import path from "path";

import type { CypressInventoryEntry } from "../models/CypressInventoryEntry.js";
import type { CypressCoverageEntry } from "../models/CypressCoverageEntry.js";

export function generateCypressCoverage(
  inventory: CypressInventoryEntry[],
): CypressCoverageEntry[] {
  const coverage = new Map<string, number>();

  for (const test of inventory) {
    const parts = test.file.split(path.sep);

    const domain = parts[0];

    const subdomain = parts.length > 2 ? parts[1] : undefined;

    const key = subdomain !== undefined ? `${domain}/${subdomain}` : domain;

    coverage.set(key, (coverage.get(key) ?? 0) + 1);
  }

  return [...coverage.entries()]
    .map(([key, tests]) => {
      const [domain, subdomain] = key.split("/");

      return {
        domain,
        subdomain,
        tests,
      };
    })
    .sort((a, b) => {
      if (b.tests !== a.tests) {
        return b.tests - a.tests;
      }

      const aKey = a.subdomain ? `${a.domain}/${a.subdomain}` : a.domain;

      const bKey = b.subdomain ? `${b.domain}/${b.subdomain}` : b.domain;

      return aKey.localeCompare(bKey);
    });
}

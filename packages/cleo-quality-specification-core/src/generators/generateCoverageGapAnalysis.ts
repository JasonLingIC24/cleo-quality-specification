import { loadApplicationMap } from "../config/loadApplicationMap.js";
import type { CoverageGapAnalysis } from "../models/CoverageGapAnalysis.js";
import type { CoverageGapEntry } from "../models/CoverageGapEntry.js";
import type { CypressInventoryEntry } from "../models/CypressInventoryEntry.js";
import { normaliseClassification } from "../helpers/normaliseClassification.js";

export function generateCoverageGapAnalysis(
  inventory: CypressInventoryEntry[],
): CoverageGapAnalysis {
  const applicationMap = loadApplicationMap();

  const entries: CoverageGapEntry[] = [];

  console.log([...new Set(inventory.map((x) => x.domain))]);

  console.log([...new Set(inventory.map((x) => `${x.domain}/${x.subdomain}`))]);

  Object.entries(applicationMap)
    .sort(([a], [b]) => a.localeCompare(b))
    .forEach(([domain, subdomains]) => {
      if (subdomains.length === 0) {
        const testCount = inventory.filter(
          (test) =>
            normaliseClassification(test.domain ?? "") ===
            normaliseClassification(domain),
        ).length;

        entries.push({
          domain,

          covered: testCount > 0,

          testCount,
        });

        return;
      }

      subdomains.forEach((subdomain) => {
        const testCount = inventory.filter(
          (test) =>
            normaliseClassification(test.domain ?? "") ===
              normaliseClassification(domain) &&
            normaliseClassification(test.subdomain ?? "") ===
              normaliseClassification(subdomain),
        ).length;

        entries.push({
          domain,

          subdomain,

          covered: testCount > 0,

          testCount,
        });
      });
    });

  const totalAreas = entries.length;

  const coveredAreas = entries.filter((entry) => entry.covered).length;

  const uncoveredAreas = totalAreas - coveredAreas;

  const coveragePercentage = Number(
    ((coveredAreas / totalAreas) * 100).toFixed(2),
  );

  return {
    totalAreas,

    coveredAreas,

    uncoveredAreas,

    coveragePercentage,

    entries,
  };
}

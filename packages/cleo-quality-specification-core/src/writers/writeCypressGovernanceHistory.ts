import fs from "fs";
import path from "path";

import type { CypressGovernanceHistoryEntry } from "../models/CypressGovernanceHistoryEntry.js";
import type { CypressGovernanceSummary } from "../models/CypressGovernanceSummary.js";

export function writeCypressGovernanceHistory(
  outputDir: string,
  historyFileName: string,
  summary: CypressGovernanceSummary,
): void {
  fs.mkdirSync(outputDir, {
    recursive: true,
  });

  const historyPath = path.join(outputDir, historyFileName);

  let history: CypressGovernanceHistoryEntry[] = [];

  if (fs.existsSync(historyPath)) {
    history = JSON.parse(
      fs.readFileSync(historyPath, "utf8"),
    ) as CypressGovernanceHistoryEntry[];
  }

  history.push({
    generatedAt: new Date().toISOString(),

    score: summary.score,

    specFiles: summary.specFiles,

    tests: summary.tests,

    coverageAreas: summary.coverageAreas,

    duplicateIds: summary.duplicateIds,

    missingIds: summary.missingIds,

    missingFeatureWrappers: summary.missingFeatureWrappers,

    missingTagsBlocks: summary.missingTagsBlocks,
  });

  history = history
    .sort(
      (a, b) =>
        new Date(a.generatedAt).getTime() - new Date(b.generatedAt).getTime(),
    )
    .slice(-365);

  if (fs.existsSync(historyPath)) {
    try {
      history = JSON.parse(
        fs.readFileSync(historyPath, "utf8"),
      ) as CypressGovernanceHistoryEntry[];
    } catch {
      history = [];
    }
  }
}

import fs from "fs";
import path from "path";

import type { CypressGovernanceHistoryEntry } from "../models/CypressGovernanceHistoryEntry.js";

export function readCypressGovernanceHistory(
  outputDir: string,
  historyFileName: string,
): CypressGovernanceHistoryEntry[] {
  const historyPath = path.join(outputDir, historyFileName);

  if (!fs.existsSync(historyPath)) {
    return [];
  }

  try {
    return JSON.parse(
      fs.readFileSync(historyPath, "utf8"),
    ) as CypressGovernanceHistoryEntry[];
  } catch {
    return [];
  }
}

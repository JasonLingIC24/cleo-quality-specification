import fs from "fs";
import path from "path";

import type { CypressTaggedTest } from "../models/CypressTagSummary.js";

export function writeTagClassificationCsv(
  outputDir: string,
  fileName: string,
  tests: CypressTaggedTest[],
): void {
  fs.mkdirSync(outputDir, {
    recursive: true,
  });

  const sortedTests = [...tests].sort((a, b) => {
    const featureComparison = a.feature.localeCompare(b.feature);

    if (featureComparison !== 0) {
      return featureComparison;
    }

    const fileComparison = a.file.localeCompare(b.file);

    if (fileComparison !== 0) {
      return fileComparison;
    }

    return a.id.localeCompare(b.id);
  });

  const rows = [
    "Id,Feature,Title,File",
    ...sortedTests.map(
      (test) =>
        `"${test.id}","${test.feature}","${test.title.replaceAll(
          '"',
          '""',
        )}","${test.file}"`,
    ),
  ];

  fs.writeFileSync(path.join(outputDir, fileName), rows.join("\n"), "utf8");
}

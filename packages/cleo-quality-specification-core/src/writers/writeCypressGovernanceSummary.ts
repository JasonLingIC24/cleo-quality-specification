import fs from "fs";
import path from "path";

export function writeCypressGovernanceSummary(
  outputDir: string,
  fileName: string,
  summary: unknown,
): void {
  fs.mkdirSync(outputDir, {
    recursive: true,
  });

  fs.writeFileSync(
    path.join(outputDir, fileName),
    JSON.stringify(summary, null, 2),
    "utf8",
  );
}

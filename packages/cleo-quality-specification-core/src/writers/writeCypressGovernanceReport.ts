import fs from "fs";
import path from "path";

export function writeCypressGovernanceReport(
  outputDir: string,
  fileName: string,
  report: unknown,
): void {
  fs.mkdirSync(outputDir, {
    recursive: true,
  });

  fs.writeFileSync(
    path.join(outputDir, fileName),
    JSON.stringify(report, null, 2),
    "utf8",
  );
}

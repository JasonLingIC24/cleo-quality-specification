import fs from "fs";
import path from "path";

export function writeCypressGovernanceTrend(
  outputDir: string,
  fileName: string,
  trend: unknown,
): void {
  fs.mkdirSync(outputDir, {
    recursive: true,
  });

  fs.writeFileSync(
    path.join(outputDir, fileName),
    JSON.stringify(trend, null, 2),
    "utf8",
  );
}

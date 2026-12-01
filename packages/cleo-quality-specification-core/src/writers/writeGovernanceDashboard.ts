import fs from "fs";
import path from "path";

export function writeGovernanceDashboard(
  outputDir: string,
  fileName: string,
  markdown: string,
): void {
  fs.mkdirSync(outputDir, {
    recursive: true,
  });

  fs.writeFileSync(path.join(outputDir, fileName), markdown, "utf8");
}

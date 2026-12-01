import fs from "fs";
import path from "path";

export function writeTraceability(
  outputDirectory: string,
  fileName: string,
  content: unknown,
): void {
  fs.mkdirSync(outputDirectory, {
    recursive: true,
  });

  fs.writeFileSync(
    path.join(outputDirectory, fileName),
    JSON.stringify(content, null, 2),
    "utf8",
  );
}

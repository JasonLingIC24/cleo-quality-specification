import fs from "fs";
import path from "path";

export function writeCypressInventory(
  outputDir: string,
  fileName: string,
  inventory: unknown,
): void {
  fs.mkdirSync(outputDir, {
    recursive: true,
  });

  fs.writeFileSync(
    path.join(outputDir, fileName),
    JSON.stringify(inventory, null, 2),
    "utf8",
  );
}

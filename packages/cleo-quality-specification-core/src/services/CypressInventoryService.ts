import fs from "fs";
import path from "path";

import type { CypressInventoryEntry } from "../models/CypressInventoryEntry.js";
import { parseCypressInventory } from "../parsers/parseCypressInventory.js";

export class CypressInventoryService {
  public buildInventory(directory: string): CypressInventoryEntry[] {
    const specFiles = this.findSpecFiles(directory);

    const inventory: CypressInventoryEntry[] = [];

    for (const file of specFiles) {
      const content = fs.readFileSync(file, "utf8");

      inventory.push(
        ...parseCypressInventory(path.relative(directory, file), content),
      );
    }

    return inventory;
  }

  public getSpecFiles(directory: string): string[] {
    return this.findSpecFiles(directory);
  }

  private findSpecFiles(directory: string): string[] {
    const results: string[] = [];

    const items = fs.readdirSync(directory, {
      withFileTypes: true,
    });

    for (const item of items) {
      const fullPath = path.join(directory, item.name);

      if (item.isDirectory()) {
        results.push(...this.findSpecFiles(fullPath));
        continue;
      }

      if (item.name.endsWith(".spec.ts")) {
        results.push(fullPath);
      }
    }

    return results;
  }
}

import type { CypressInventoryEntry } from "../models/CypressInventoryEntry.js";

export function parseCypressInventory(
  fileName: string,
  fileContent: string,
): CypressInventoryEntry[] {
  const entries: CypressInventoryEntry[] = [];

  const domain = fileContent.match(/@domain:([a-z0-9-]+)/)?.[1];

  const subdomain = fileContent.match(/@subdomain:([a-z0-9-]+)/)?.[1];

  const suite =
    fileContent.match(/@suite:([a-z0-9-]+)/)?.[1] ??
    fileContent.match(/@nightly|@smoke|@regression/)?.[0]?.replace("@", "");

  const testRegex = /it\s*\(\s*[`'"]\[([A-Z0-9-]+)\]\s*([^`'"]+)/g;

  let match: RegExpExecArray | null;

  while ((match = testRegex.exec(fileContent)) !== null) {
    entries.push({
      file: fileName,
      id: match[1].trim(),
      title: match[2].trim(),
      domain,
      subdomain,
      suite,
    });
  }

  return entries;
}

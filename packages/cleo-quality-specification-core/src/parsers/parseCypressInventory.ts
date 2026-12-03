import type {
  CypressInventoryEntry,
  CypressTestModifier,
} from "../models/CypressInventoryEntry.js";

export function parseCypressInventory(
  fileName: string,
  fileContent: string,
): CypressInventoryEntry[] {
  const entries: CypressInventoryEntry[] = [];

  const domain = fileContent.match(/@domain:([a-z0-9-]+)/)?.[1];

  const subdomain = fileContent.match(/@subdomain:([a-z0-9-]+)/)?.[1];

  const feature = fileContent.match(/Feature:\s*(.+)/)?.[1];

  const suite =
    fileContent.match(/@suite:([a-z0-9-]+)/)?.[1] ??
    fileContent.match(/@nightly|@smoke|@regression/)?.[0]?.replace("@", "");

  const testRegex =
    /it(?:(\.skip|\.only))?\s*\(\s*[`'"]\[([A-Z0-9-]+)\]\s*([^`'"]+)/g;

  let match: RegExpExecArray | null;

  while ((match = testRegex.exec(fileContent)) !== null) {
    const modifier: CypressTestModifier =
      match[1] === ".skip" ? "skip" : match[1] === ".only" ? "only" : "normal";

    entries.push({
      file: fileName,

      id: match[2].trim(),

      title: match[3].trim(),

      modifier,

      feature,

      domain,
      subdomain,
      suite,
    });
  }

  return entries;
}

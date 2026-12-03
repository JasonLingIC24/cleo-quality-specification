import type { CypressInventoryEntry } from "../models/CypressInventoryEntry.js";
import type {
  CypressTagClassification,
  CypressTagSummary,
} from "../models/CypressTagSummary.js";

function addToClassification(
  target: Record<string, CypressTagClassification>,
  key: string,
  test: CypressInventoryEntry,
): void {
  if (!target[key]) {
    target[key] = {
      count: 0,
      tests: [],
    };
  }

  target[key].count++;

  target[key].tests.push({
    id: test.id,
    title: test.title,
    feature: test.feature ?? "",
    file: test.file,
  });
}

export function generateCypressTagSummary(
  inventory: CypressInventoryEntry[],
): CypressTagSummary {
  const domains: Record<string, CypressTagClassification> = {};

  const suites: Record<string, CypressTagClassification> = {};

  const modifiers: Record<string, CypressTagClassification> = {};

  inventory.forEach((test) => {
    if (test.domain) {
      addToClassification(domains, test.domain, test);
    }

    if (test.suite) {
      addToClassification(suites, test.suite, test);
    }

    addToClassification(modifiers, test.modifier, test);
  });

  return {
    domains,
    suites,
    modifiers,
  };
}

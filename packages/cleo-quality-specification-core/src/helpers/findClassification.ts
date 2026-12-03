import type { CypressTagSummary } from "../models/CypressTagSummary.js";

export function findClassification(
  tagSummary: CypressTagSummary,
  classification: string,
) {
  return (
    tagSummary.domains[classification] ??
    tagSummary.suites[classification] ??
    tagSummary.modifiers[classification]
  );
}

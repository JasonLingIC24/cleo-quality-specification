import type { TestSpecification } from "@cleo-quality-specification/test-specification";

import type { AssertionTraceabilityEntry } from "../models/AssertionTraceabilityEntry.js";

export function generateAssertionTraceability(
  specification: TestSpecification,
): AssertionTraceabilityEntry[] {
  const results: AssertionTraceabilityEntry[] = [];

  for (const scenario of specification.scenarios) {
    for (const expectedResult of scenario.expectedResults) {
      results.push({
        sourceType: "jira",

        assertionId: expectedResult.id,

        jiraKey: specification.jiraKey,

        requirementId: scenario.requirementId,

        scenarioId: scenario.id,
        scenarioTitle: scenario.title,

        assertion: expectedResult.text,
      });
    }
  }

  return results;
}

export interface AssertionTraceabilityEntry {
  sourceType: "jira" | "cypress";
  assertionId: string;
  jiraKey: string;
  requirementId?: string;
  scenarioId: string;
  scenarioTitle: string;
  assertion: string;
}

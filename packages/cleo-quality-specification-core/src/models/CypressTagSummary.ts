export interface CypressTaggedTest {
  id: string;

  title: string;

  feature: string;

  file: string;
}

export interface CypressTagClassification {
  count: number;

  tests: CypressTaggedTest[];
}

export interface CypressTagSummary {
  domains: Record<string, CypressTagClassification>;

  suites: Record<string, CypressTagClassification>;

  modifiers: Record<string, CypressTagClassification>;
}

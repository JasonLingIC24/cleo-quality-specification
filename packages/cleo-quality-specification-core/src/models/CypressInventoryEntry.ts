export type CypressTestModifier = "normal" | "skip" | "only";

export interface CypressInventoryEntry {
  file: string;

  id: string;

  title: string;

  feature?: string;

  modifier: CypressTestModifier;

  domain?: string;

  subdomain?: string;

  suite?: string;
}

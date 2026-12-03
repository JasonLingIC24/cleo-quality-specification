import type { TestSpecification } from "@cleo-quality-specification/test-specification";

export function buildArtifactPrefix(specification: TestSpecification): string {
  const parts = [
    specification.domain,
    specification.subdomain,
    specification.jiraKey,
  ].filter((part): part is string => Boolean(part?.trim()));

  return parts.join("-");
}

import type { TestSpecification } from "@cleo-quality-specification/test-specification";

import { TEST_SPECIFICATION_VERSION } from "@cleo-quality-specification/test-specification";

import type { ValidationResult } from "../models/ValidationResult.js";

const ASSERTION_ID_REGEX = /^MA-[A-Z]+-\d+-\d+$/;

const VALID_TAG_PREFIXES = [
  "@domain:",
  "@subdomain:",
  "@suite:",
  "@capability:",
];

export function validateSpecification(
  specification: TestSpecification,
): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  //
  // Specification Version
  //

  if (specification.schemaVersion !== TEST_SPECIFICATION_VERSION) {
    errors.push(
      [
        "Unsupported specification version.",
        `Expected: ${TEST_SPECIFICATION_VERSION}`,
        `Actual: ${specification.schemaVersion}`,
      ].join(" "),
    );
  }

  //
  // Tags
  //

  const tags = specification.tags ?? [];

  const seenTags = new Set<string>();

  for (const tag of tags) {
    if (seenTags.has(tag)) {
      errors.push(`Duplicate tag detected: ${tag}`);
    }

    seenTags.add(tag);

    if (tag !== tag.toLowerCase()) {
      errors.push(`Tag must be lowercase: ${tag}`);
    }

    const validPrefix = VALID_TAG_PREFIXES.some((prefix) =>
      tag.startsWith(prefix),
    );

    if (!validPrefix) {
      errors.push(`Unsupported tag format: ${tag}`);
    }
  }

  const domainTags = tags.filter((tag) => tag.startsWith("@domain:"));

  const subdomainTags = tags.filter((tag) => tag.startsWith("@subdomain:"));

  if (domainTags.length > 1) {
    errors.push("Specification contains multiple domain tags");
  }

  if (subdomainTags.length > 1) {
    errors.push("Specification contains multiple subdomain tags");
  }

  //
  // Scenarios
  //

  const scenarioIds = new Set<string>();
  const assertionIds = new Set<string>();

  for (const scenario of specification.scenarios) {
    if (scenarioIds.has(scenario.id)) {
      errors.push(`Duplicate scenario ID detected: ${scenario.id}`);
    }

    scenarioIds.add(scenario.id);

    if (!scenario.title?.trim()) {
      errors.push(`Scenario '${scenario.id}' contains no title`);
    }

    if (!scenario.expectedResults || scenario.expectedResults.length === 0) {
      errors.push(`Scenario '${scenario.id}' contains no expected results`);

      continue;
    }

    //
    // Assertions
    //

    for (const expectedResult of scenario.expectedResults) {
      if (!expectedResult.id?.trim()) {
        errors.push(
          `Scenario '${scenario.id}' contains an assertion with no ID`,
        );

        continue;
      }

      if (!expectedResult.text?.trim()) {
        errors.push(`Assertion '${expectedResult.id}' contains no text`);
      }

      if (assertionIds.has(expectedResult.id)) {
        errors.push(`Duplicate assertion ID detected: ${expectedResult.id}`);
      }

      if (!ASSERTION_ID_REGEX.test(expectedResult.id)) {
        errors.push(
          `Assertion ID '${expectedResult.id}' does not match the required format`,
        );
      }

      assertionIds.add(expectedResult.id);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}

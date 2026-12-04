import type { TestSpecification } from "@cleo-quality-specification/test-specification";
import { TEST_SPECIFICATION_VERSION } from "@cleo-quality-specification/test-specification";
import type { ValidationResult } from "../models/ValidationResult.js";
import { validateApplicationClassification } from "./validateApplicationClassification.js";

const ASSERTION_ID_REGEX = /^MA-[A-Z]+-\d+-\d+$/;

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
  // Domain
  //

  if (specification.domain && specification.domain.trim().length === 0) {
    errors.push("Specification domain cannot be empty");
  }

  //
  // Subdomain
  //

  if (specification.subdomain && specification.subdomain.trim().length === 0) {
    errors.push("Specification subdomain cannot be empty");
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

  errors.push(...validateApplicationClassification(specification));

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}

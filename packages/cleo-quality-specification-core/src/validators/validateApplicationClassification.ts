import type { TestSpecification } from "@cleo-quality-specification/test-specification";

import { loadApplicationMap } from "../config/loadApplicationMap.js";

export function validateApplicationClassification(
  specification: TestSpecification,
): string[] {
  const errors: string[] = [];

  const map = loadApplicationMap();

  //
  // Domain required
  //

  if (!specification.domain) {
    errors.push(
      [
        "Domain is required.",
        "",
        "Valid domains:",
        ...Object.keys(map)
          .sort()
          .map((domain) => `- ${domain}`),
      ].join("\n"),
    );

    return errors;
  }

  const validDomains = Object.keys(map);

  //
  // Resolve canonical domain
  //

  const matchedDomain = resolveCanonicalValue(
    specification.domain,
    validDomains,
  );

  if (!matchedDomain) {
    const suggestion = findClosestMatch(specification.domain, validDomains);

    errors.push(
      [
        `Unknown domain: '${specification.domain}'`,
        suggestion ? `Did you mean: '${suggestion}'?` : "",
        "",
        "Valid domains:",
        ...validDomains.sort().map((domain) => `- ${domain}`),
      ]
        .filter(Boolean)
        .join("\n"),
    );

    return errors;
  }

  //
  // Replace with canonical value
  //

  specification.domain = matchedDomain;

  const subdomains = map[matchedDomain];

  //
  // Subdomain required
  //

  if (subdomains.length > 0 && !specification.subdomain) {
    errors.push(
      [
        `Domain '${matchedDomain}' requires a subdomain.`,
        "",
        `Valid subdomains for '${matchedDomain}':`,
        ...subdomains.sort().map((subdomain) => `- ${subdomain}`),
      ].join("\n"),
    );

    return errors;
  }

  //
  // Subdomain validation
  //

  if (specification.subdomain) {
    const matchedSubdomain = resolveCanonicalValue(
      specification.subdomain,
      subdomains,
    );

    if (!matchedSubdomain) {
      const suggestion = findClosestMatch(specification.subdomain, subdomains);

      errors.push(
        [
          `Unknown subdomain: '${specification.subdomain}'`,
          `Domain: ${matchedDomain}`,
          suggestion ? `Did you mean: '${suggestion}'?` : "",
          "",
          `Valid subdomains for '${matchedDomain}':`,
          ...subdomains.sort().map((subdomain) => `- ${subdomain}`),
        ]
          .filter(Boolean)
          .join("\n"),
      );
    } else {
      specification.subdomain = matchedSubdomain;
    }
  }

  return errors;
}

function normaliseClassification(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[\s_-]+/g, "");
}

function resolveCanonicalValue(
  value: string,
  candidates: string[],
): string | undefined {
  const normalisedValue = normaliseClassification(value);

  return candidates.find(
    (candidate) => normaliseClassification(candidate) === normalisedValue,
  );
}

function findClosestMatch(
  value: string,
  candidates: string[],
): string | undefined {
  const normalisedValue = normaliseClassification(value);

  return candidates.find((candidate) => {
    const normalisedCandidate = normaliseClassification(candidate);

    return (
      normalisedCandidate === normalisedValue ||
      normalisedCandidate.includes(normalisedValue) ||
      normalisedValue.includes(normalisedCandidate)
    );
  });
}

#!/usr/bin/env node
import "dotenv/config";
import fs from "fs";
import { Command } from "commander";
import type { TestSpecification } from "@cleo-quality-specification/test-specification";
import {
  buildArtifactPrefix,
  parseManualQaTicket,
  generateFeature,
  generateCypress,
  generateWorkbook,
  writeWorkbook,
  writeFeature,
  writeCypress,
  writeSpecification,
  validateManualQaTicket,
  validateSpecification,
  JiraClient,
  parseJiraIssue,
  generateAssertionTraceability,
  writeTraceability,
  CypressInventoryService,
  writeCypressInventory,
  validateCypressInventory,
  validateCypressStandards,
  generateCypressCoverage,
  generateCypressGovernanceSummary,
  writeCypressGovernanceSummary,
  writeCypressGovernanceHistory,
  readCypressGovernanceHistory,
  generateCypressGovernanceTrend,
  writeCypressGovernanceTrend,
  generateCypressGovernanceReport,
  writeCypressGovernanceReport,
  generateGovernanceDashboard,
  writeGovernanceDashboard,
  generateConfluenceGovernanceDashboard,
  generateCypressTagSummary,
  writeTagClassificationCsv,
  findClassification,
  CypressTagClassification,
  loadApplicationMap,
  generateCoverageGapAnalysis,
} from "@cleo-quality-specification/core";
import { ConfluenceClient } from "./confluence/ConfluenceClient.js";
import { ConfluenceConfig } from "./confluence/ConfluenceConfig.js";

const program = new Command();

program.name("cleo-quality-specification");
program.description("Cleo Quality Specification Platform");

async function generateArtifacts(
  specification: TestSpecification,
  includeWorkbook = false,
) {
  const validation = validateSpecification(specification);

  if (!validation.valid) {
    console.error("");

    console.error("Specification validation failed");

    validation.errors.forEach((error) => console.error(`- ${error}`));

    process.exit(1);
  }

  if (validation.warnings.length > 0) {
    console.log("\nWarnings:");

    validation.warnings.forEach((warning) => console.log(`⚠ ${warning}`));
  }

  if (!validation.valid) {
    console.log("\nSpecification validation failed:\n");

    validation.errors.forEach((error) => console.log(`❌ ${error}`));

    process.exit(1);
  }

  const outputDir = "output";

  const prefix = buildArtifactPrefix(specification);

  writeFeature(outputDir, `${prefix}.feature`, generateFeature(specification));

  writeCypress(outputDir, `${prefix}.spec.ts`, generateCypress(specification));

  writeSpecification(outputDir, `${prefix}.specification.json`, specification);

  const traceability = generateAssertionTraceability(specification);

  writeTraceability(
    outputDir,
    `${prefix}-assertion-traceability.json`,
    traceability,
  );

  console.log(`📊 Scenarios: ${specification.scenarios.length}`);

  console.log(`📊 Assertions: ${traceability.length}`);

  if (includeWorkbook) {
    const workbook = await generateWorkbook(specification);

    await writeWorkbook(outputDir, `${prefix}-manual-tests.xlsx`, workbook);
  }

  console.log(`✅ Generated artefacts for ${prefix}`);
  console.log(`📂 Output: ./${outputDir}`);
}

program
  .command("generate")
  .argument("<file>", "Manual QA ticket JSON")
  .action(async (filePath) => {
    const raw = fs.readFileSync(filePath, "utf8");

    const ticket = JSON.parse(raw);

    const specification = parseManualQaTicket(ticket);

    await generateArtifacts(specification);
  });

program
  .command("validate")
  .argument("<file>", "Manual QA ticket JSON")
  .action((filePath) => {
    const raw = fs.readFileSync(filePath, "utf8");

    const ticket = JSON.parse(raw);

    const result = validateManualQaTicket(ticket);

    if (result.warnings.length) {
      console.log("\nWarnings:");

      result.warnings.forEach((warning) => console.log(`⚠ ${warning}`));
    }

    if (result.errors.length) {
      console.log("\nErrors:");

      result.errors.forEach((error) => console.log(`❌ ${error}`));

      process.exit(1);
    }

    console.log("✅ Validation passed");
  });

program
  .command("generate-spec")
  .argument("<file>", "Manual QA ticket JSON")
  .action((filePath) => {
    const raw = fs.readFileSync(filePath, "utf8");

    const ticket = JSON.parse(raw);

    const specification = parseManualQaTicket(ticket);

    writeSpecification(
      "output",
      `${specification.jiraKey}.specification.json`,
      specification,
    );

    console.log(`✅ Generated specification for ${specification.jiraKey}`);
  });

program
  .command("jira")
  .argument("<issueKey>")
  .action(async (issueKey) => {
    const baseUrl = process.env.ATLASSIAN_BASE_URL;
    const email = process.env.ATLASSIAN_EMAIL;
    const apiToken = process.env.ATLASSIAN_API_TOKEN;

    if (!baseUrl) {
      throw new Error("ATLASSIAN_BASE_URL is not configured");
    }

    if (!email) {
      throw new Error("ATLASSIAN_EMAIL is not configured");
    }

    if (!apiToken) {
      throw new Error("ATLASSIAN_API_TOKEN is not configured");
    }

    const client = new JiraClient({
      baseUrl,
      email,
      apiToken,
    });

    const issue = await client.getIssue(issueKey);

    const specification = parseJiraIssue(issue);

    await generateArtifacts(specification, true);
  });

program
  .command("generate-from-spec")
  .argument("<file>", "Specification JSON")
  .action(async (filePath) => {
    const raw = fs.readFileSync(filePath, "utf8");

    const specification = JSON.parse(raw) as TestSpecification;

    await generateArtifacts(specification, true);
  });

program
  .command("inventory-cypress")
  .argument("<directory>", "Cypress root directory")
  .action((directory) => {
    const service = new CypressInventoryService();

    const inventory = service.buildInventory(directory);

    const validation = validateCypressInventory(inventory);

    const coverage = generateCypressCoverage(inventory);

    console.log("");
    console.log("Inventory Summary");
    console.log("-----------------");

    console.log(`Tests: ${validation.totalTests}`);

    console.log("");

    console.log(`Coverage Areas: ${coverage.length}`);

    console.log("");

    console.log(`Missing Domain Tags: ${validation.missingDomainTags}`);

    console.log(
      `Files Missing Domain Tags: ${validation.missingDomainTagFiles.length}`,
    );

    validation.missingDomainTagFiles
      .slice(0, 20)
      .forEach((file) => console.log(`  - ${file}`));

    console.log("");

    console.log(`Missing Suite Tags: ${validation.missingSuiteTags}`);

    console.log(
      `Files Missing Suite Tags: ${validation.missingSuiteTagFiles.length}`,
    );

    validation.missingSuiteTagFiles
      .slice(0, 20)
      .forEach((file) => console.log(`  - ${file}`));

    console.log("");

    console.log(`Duplicate IDs: ${validation.duplicateIds.length}`);

    if (validation.duplicateIds.length > 0) {
      console.log("");

      console.log("Duplicate Test IDs");
      console.log("------------------");

      validation.duplicateIds.forEach((duplicate) => {
        console.log(`ID: ${duplicate.id}`);

        duplicate.files.forEach((file) => {
          console.log(`  - ${file}`);
        });

        console.log("");
      });
    }

    writeCypressInventory("output", "cypress-inventory.json", inventory);

    writeCypressInventory("output", "cypress-test-distribution.json", coverage);

    writeCypressInventory(
      "output",
      "cypress-inventory-validation.json",
      validation,
    );

    console.log(`✅ Inventory generated (${inventory.length} tests)`);

    console.log("📂 Output: ./output/cypress-inventory.json");
    console.log("📂 Output: ./output/cypress-test-distribution.json");
    console.log("📂 Output: ./output/cypress-inventory-validation.json");
  });

program
  .command("validate-cypress")
  .argument("<directory>", "Cypress root directory")
  .action((directory) => {
    const service = new CypressInventoryService();

    const specFiles = service.getSpecFiles(directory);

    const result = validateCypressStandards(specFiles);

    const inventory = service.buildInventory(directory);

    const tagSummary = generateCypressTagSummary(inventory);

    const coverageGapAnalysis = generateCoverageGapAnalysis(inventory);

    writeCypressInventory("output", "cypress-inventory.json", inventory);
    const coverage = generateCypressCoverage(inventory);

    const governanceSummary = generateCypressGovernanceSummary(
      result,
      coverage,
    );

    console.log("");
    console.log("Cypress Standards Report");
    console.log("------------------------");

    console.log(`Spec Files: ${result.specFiles}`);

    console.log(`Governed IDs: ${result.governedIds}`);

    console.log(`Files Missing IDs: ${result.missingIds.length}`);

    console.log(
      `Files Missing Feature Wrappers: ${result.missingFeatureWrappers.length}`,
    );

    console.log(
      `Files Missing Tags Blocks: ${result.missingTagsBlocks.length}`,
    );

    console.log(`Duplicate IDs: ${result.duplicateIds.length}`);

    if (result.duplicateIds.length > 0) {
      console.log("");
      console.log("Duplicate Test IDs");
      console.log("------------------");

      result.duplicateIds.forEach((duplicate) => {
        console.log(`${duplicate.id}`);

        duplicate.files.forEach((file) => {
          console.log(`  - ${file}`);
        });

        console.log("");
      });
    }

    console.log("");
    writeCypressGovernanceSummary(
      "output",
      "cypress-governance-summary.json",
      governanceSummary,
    );

    writeCypressGovernanceHistory(
      "output",
      "cypress-governance-history.json",
      governanceSummary,
    );

    const history = readCypressGovernanceHistory(
      "output",
      "cypress-governance-history.json",
    );

    const trend = generateCypressGovernanceTrend(history);

    const report = generateCypressGovernanceReport(
      governanceSummary,
      trend,
      result,
      coverage,
      tagSummary,
      coverageGapAnalysis,
    );

    writeCypressGovernanceTrend(
      "output",
      "cypress-governance-trend.json",
      trend,
    );

    writeCypressGovernanceReport(
      "output",
      "cypress-governance-report.json",
      report,
    );

    const dashboard = generateGovernanceDashboard(report);

    writeGovernanceDashboard("output", "governance-dashboard.md", dashboard);

    console.log("");
    console.log("Governance Summary");
    console.log("------------------");

    console.log(`Governance Score: ${governanceSummary.score}%`);

    console.log("");
    console.log("Trend");
    console.log("-----");

    console.log(
      `Governed IDs: ${trend.governedIds.current} (${trend.governedIds.delta >= 0 ? "+" : ""}${trend.governedIds.delta})`,
    );

    console.log(
      `Coverage Areas: ${trend.coverageAreas.current} (${trend.coverageAreas.delta >= 0 ? "+" : ""}${trend.coverageAreas.delta})`,
    );

    console.log(
      `Governance Score: ${trend.score.current}% (${trend.score.delta >= 0 ? "+" : ""}${trend.score.delta})`,
    );

    const hasFailures =
      result.duplicateIds.length > 0 ||
      result.missingIds.length > 0 ||
      result.missingFeatureWrappers.length > 0 ||
      result.missingTagsBlocks.length > 0;

    if (hasFailures) {
      console.log("");
      console.log("❌ Cypress standards validation failed");

      process.exit(1);
    }

    console.log("");
    console.log("✅ Cypress standards validation passed");
  });

program.command("publish-confluence").action(async () => {
  const reportPath = "output/cypress-governance-report.json";

  if (!fs.existsSync(reportPath)) {
    throw new Error("Governance report not found. Run validate-cypress first.");
  }

  const report = JSON.parse(fs.readFileSync(reportPath, "utf8"));

  const content = generateConfluenceGovernanceDashboard(report);

  const client = new ConfluenceClient();

  const page = await client.getPage(ConfluenceConfig.governancePageId);

  await client.updatePage(page.id, page.title, page.version.number, content);

  console.log("");
  console.log("✅ Governance dashboard published to Confluence");
});

program
  .command("list-tests")
  .argument("<classifications...>")
  .action((classifications: string[]) => {
    const reportPath = "output/cypress-governance-report.json";

    if (!fs.existsSync(reportPath)) {
      throw new Error(
        "Governance report not found. Run validate-cypress first.",
      );
    }

    const report = JSON.parse(fs.readFileSync(reportPath, "utf8"));

    const tagSummary = report.tagSummary;

    const totalGovernedIds = report.summary.governedIds;

    const matches = classifications.map((classification) => {
      const result = findClassification(tagSummary, classification);

      if (!result) {
        throw new Error(`Classification not found: ${classification}`);
      }

      return result;
    });

    const first = matches[0];

    const filtered = first.tests.filter((test) =>
      matches.every((match) =>
        match.tests.some((candidate) => candidate.id === test.id),
      ),
    );

    const outputFile = `${classifications.join("-")}.csv`;

    writeTagClassificationCsv("output", outputFile, filtered);

    console.log("");

    console.log(`Classifications: ${classifications.join(", ")}`);

    const percentage = ((filtered.length / totalGovernedIds) * 100).toFixed(2);

    console.log(`Matching Tests: ${filtered.length} (${percentage}%)`);

    console.log(`CSV: output/${outputFile}`);
  });

program.command("list-classifications").action(() => {
  const reportPath = "output/cypress-governance-report.json";

  if (!fs.existsSync(reportPath)) {
    throw new Error("Governance report not found. Run validate-cypress first.");
  }

  const report = JSON.parse(fs.readFileSync(reportPath, "utf8"));

  const totalGovernedIds = report.summary.governedIds;

  const tagSummary = report.tagSummary;

  const domains = Object.entries(tagSummary.domains) as [
    string,
    CypressTagClassification,
  ][];

  const suites = Object.entries(tagSummary.suites) as [
    string,
    CypressTagClassification,
  ][];

  const modifiers = Object.entries(tagSummary.modifiers) as [
    string,
    CypressTagClassification,
  ][];

  console.log("");

  console.log("Domains");
  console.log("-------");

  domains
    .sort(([, a], [, b]) => b.count - a.count)
    .forEach(([domain, value]) => {
      const percentage = ((value.count / totalGovernedIds) * 100).toFixed(2);

      console.log(`${domain}: ${value.count} (${percentage}%)`);
    });

  console.log("");

  console.log("Suites");
  console.log("------");

  suites
    .sort(([, a], [, b]) => b.count - a.count)
    .forEach(([suite, value]) => {
      const percentage = ((value.count / totalGovernedIds) * 100).toFixed(2);

      console.log(`${suite}: ${value.count} (${percentage}%)`);
    });

  console.log("");

  console.log("Modifiers");
  console.log("---------");

  modifiers
    .sort(([, a], [, b]) => b.count - a.count)
    .forEach(([modifier, value]) => {
      const percentage = ((value.count / totalGovernedIds) * 100).toFixed(2);

      console.log(`${modifier}: ${value.count} (${percentage}%)`);
    });

  console.log("");

  console.log(`Total Governed IDs: ${totalGovernedIds}`);
});

program
  .command("list-application-map")
  .option("--coverage", "Show current coverage information")
  .action((options) => {
    const applicationMap = loadApplicationMap();

    if (!options.coverage) {
      console.log("");

      Object.entries(applicationMap)
        .sort(([a], [b]) => a.localeCompare(b))
        .forEach(([domain, subdomains]) => {
          console.log(domain);

          if (subdomains.length === 0) {
            console.log("  └─ Root domain only");
          } else {
            subdomains.sort().forEach((subdomain, index) => {
              const prefix = index === subdomains.length - 1 ? "  └─" : "  ├─";

              console.log(`${prefix} ${subdomain}`);
            });
          }

          console.log("");
        });

      return;
    }

    const report = JSON.parse(
      fs.readFileSync("output/cypress-governance-report.json", "utf8"),
    );

    const coverageEntries = report.coverageGapAnalysis.entries;

    const analysis = report.coverageGapAnalysis;

    console.log("");

    console.log(`Coverage: ${analysis.coveragePercentage}%`);

    console.log(
      `Covered Areas: ${analysis.coveredAreas}/${analysis.totalAreas}`,
    );

    console.log(`Coverage Gaps: ${analysis.uncoveredAreas}`);

    console.log("");

    Object.entries(applicationMap)
      .sort(([a], [b]) => a.localeCompare(b))
      .forEach(([domain, subdomains]) => {
        console.log(domain);

        if (subdomains.length === 0) {
          const entry = coverageEntries.find(
            (item: any) => item.domain === domain,
          );

          console.log(
            `  └─ Root Domain ${
              entry?.covered ? `✅ ${entry.testCount}` : "❌ 0"
            }`,
          );

          console.log("");

          return;
        }

        subdomains.sort().forEach((subdomain, index) => {
          const entry = coverageEntries.find(
            (item: any) =>
              item.domain === domain && item.subdomain === subdomain,
          );

          const prefix = index === subdomains.length - 1 ? "  └─" : "  ├─";

          console.log(
            `${prefix} ${subdomain} ${
              entry?.covered ? `✅ ${entry.testCount}` : "❌ 0"
            }`,
          );
        });

        console.log("");
      });
  });

program.command("coverage-gap-analysis").action(() => {
  const report = JSON.parse(
    fs.readFileSync("output/cypress-governance-report.json", "utf8"),
  );

  const analysis = report.coverageGapAnalysis;

  console.log("");

  console.log(`Coverage: ${analysis.coveragePercentage}%`);

  console.log(`Covered Areas: ${analysis.coveredAreas}/${analysis.totalAreas}`);

  console.log(`Coverage Gaps: ${analysis.uncoveredAreas}`);

  console.log("");

  if (analysis.uncoveredAreas === 0) {
    console.log("✅ No coverage gaps detected");

    return;
  }

  console.log("Coverage Gaps");
  console.log("-------------");

  analysis.entries
    .filter((entry: any) => !entry.covered)
    .forEach((entry: any) => {
      console.log(`${entry.domain}/${entry.subdomain ?? "Root Domain"}`);
    });
});

program.parse();

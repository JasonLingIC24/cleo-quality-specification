#!/usr/bin/env node
import "dotenv/config";
import fs from "fs";
import { Command } from "commander";
import type { TestSpecification } from "@cleo-quality-specification/test-specification";
import {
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

  writeFeature(
    outputDir,
    `${specification.jiraKey}.feature`,
    generateFeature(specification),
  );

  writeCypress(
    outputDir,
    `${specification.jiraKey}.spec.ts`,
    generateCypress(specification),
  );

  writeSpecification(
    outputDir,
    `${specification.jiraKey}.specification.json`,
    specification,
  );

  const traceability = generateAssertionTraceability(specification);

  writeTraceability(
    outputDir,
    `${specification.jiraKey}-assertion-traceability.json`,
    traceability,
  );

  console.log(`📊 Scenarios: ${specification.scenarios.length}`);

  console.log(`📊 Assertions: ${traceability.length}`);

  if (includeWorkbook) {
    const workbook = await generateWorkbook(specification);

    await writeWorkbook(
      outputDir,
      `${specification.jiraKey}-manual-tests.xlsx`,
      workbook,
    );
  }

  console.log(`✅ Generated artefacts for ${specification.jiraKey}`);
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
    const baseUrl = process.env.JIRA_BASE_URL;
    const email = process.env.JIRA_EMAIL;
    const apiToken = process.env.JIRA_API_TOKEN;

    if (!baseUrl) {
      throw new Error("JIRA_BASE_URL is not configured");
    }

    if (!email) {
      throw new Error("JIRA_EMAIL is not configured");
    }

    if (!apiToken) {
      throw new Error("JIRA_API_TOKEN is not configured");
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

program.parse();

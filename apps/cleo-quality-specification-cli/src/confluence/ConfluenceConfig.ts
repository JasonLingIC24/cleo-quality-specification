export const ConfluenceConfig = {
  baseUrl: process.env.ATLASSIAN_BASE_URL ?? "",

  email: process.env.ATLASSIAN_EMAIL ?? "",

  apiToken: process.env.ATLASSIAN_API_TOKEN ?? "",

  governancePageId: process.env.ATLASSIAN_CONFLUENCE_GOVERNANCE_PAGE_ID ?? "",
};

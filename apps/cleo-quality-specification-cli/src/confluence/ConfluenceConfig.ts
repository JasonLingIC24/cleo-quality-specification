export const ConfluenceConfig = {
  baseUrl: process.env.CONFLUENCE_BASE_URL ?? "",

  email: process.env.CONFLUENCE_EMAIL ?? "",

  apiToken: process.env.CONFLUENCE_API_TOKEN ?? "",

  governancePageId: process.env.CONFLUENCE_GOVERNANCE_PAGE_ID ?? "",
};

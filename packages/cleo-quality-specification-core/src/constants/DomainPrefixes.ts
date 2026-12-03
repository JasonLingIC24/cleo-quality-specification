export const DomainPrefixes = {
  cases: "CAS",

  dashboard: "DAS",

  home: "HOM",

  inProgress: "INP",

  login: "LOG",

  outgoingMessages: "OUT",

  patients: "PAT",

  reports: "REP",

  serviceProvider: "SER",

  users: "USE",
} as const;

export type SupportedDomain = keyof typeof DomainPrefixes;

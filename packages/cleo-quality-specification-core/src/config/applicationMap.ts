import type { ApplicationMap } from "../models/ApplicationMap.js";

export const applicationMap: ApplicationMap = {
  api: [],

  cases: [],

  inProgress: [],

  integrations: ["bars", "details", "gpconnect", "virtual-waiting-room"],

  login: [],

  patients: [
    "about",
    "auditlog",
    "cases",
    "gpconnectrecord",
    "importantnotes",
    "meds",
    "registration",
    "search",
    "timeline",
  ],

  reports: [],

  serviceProvider: [],

  users: [],
};

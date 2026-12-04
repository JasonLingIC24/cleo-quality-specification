import { applicationMap } from "./applicationMap.js";
import type { ApplicationMap } from "../models/ApplicationMap.js";

export function loadApplicationMap(): ApplicationMap {
  return applicationMap;
}

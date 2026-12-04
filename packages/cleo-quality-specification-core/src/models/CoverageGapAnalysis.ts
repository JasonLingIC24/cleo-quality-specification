import type { CoverageGapEntry } from "./CoverageGapEntry.js";

export interface CoverageGapAnalysis {
  totalAreas: number;

  coveredAreas: number;

  uncoveredAreas: number;

  coveragePercentage: number;

  entries: CoverageGapEntry[];
}

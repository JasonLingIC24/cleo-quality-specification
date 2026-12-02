import type { CypressGovernanceHistoryEntry } from "../models/CypressGovernanceHistoryEntry.js";
import type {
  CypressGovernanceTrend,
  CypressGovernanceTrendMetric,
} from "../models/CypressGovernanceTrend.js";

function buildMetric(
  current: number,
  previous: number,
): CypressGovernanceTrendMetric {
  return {
    current,
    previous,
    delta: current - previous,
  };
}

export function generateCypressGovernanceTrend(
  history: CypressGovernanceHistoryEntry[],
): CypressGovernanceTrend {
  const current = history[history.length - 1];

  const previous = history.length > 1 ? history[history.length - 2] : current;

  return {
    score: buildMetric(current.score, previous.score),

    governedIds: buildMetric(current.governedIds, previous.governedIds),

    coverageAreas: buildMetric(current.coverageAreas, previous.coverageAreas),

    specFiles: buildMetric(current.specFiles, previous.specFiles),
  };
}

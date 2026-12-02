export interface CypressGovernanceTrendMetric {
  current: number;

  previous: number;

  delta: number;
}

export interface CypressGovernanceTrend {
  score: CypressGovernanceTrendMetric;

  governedIds: CypressGovernanceTrendMetric;

  coverageAreas: CypressGovernanceTrendMetric;

  specFiles: CypressGovernanceTrendMetric;
}

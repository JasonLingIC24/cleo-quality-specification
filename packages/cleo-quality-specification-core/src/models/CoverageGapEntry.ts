export interface CoverageGapEntry {
  domain: string;

  subdomain?: string;

  covered: boolean;

  testCount: number;
}

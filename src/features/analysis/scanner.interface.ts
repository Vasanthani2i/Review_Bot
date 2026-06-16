export interface Finding {
  file: string;
  line: number;
  message: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  ruleId: string;
}

export interface AnalysisScanner {
  name: string;
  scan(files: Record<string, string>): Promise<Finding[]>;
}

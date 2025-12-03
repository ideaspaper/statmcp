/**
 * Shared TypeScript interfaces for StatsMCP
 */

// Descriptive Statistics Types
export interface SummaryResult {
  count: number;
  mean: number;
  median: number;
  mode: number[];
  std: number;
  variance: number;
  min: number;
  max: number;
  range: number;
  q1: number;
  q2: number;
  q3: number;
  iqr: number;
  skewness: number;
  kurtosis: number;
}

export interface PercentilesResult {
  percentiles: Record<number, number>;
}

export interface DistributionResult {
  skewness: number;
  kurtosis: number;
  normalityTest: {
    statistic: number;
    pValue: number;
    isNormal: boolean;
  };
  histogram: {
    bins: number[];
    counts: number[];
    binWidth: number;
  };
}

// Inferential Statistics Types
export interface TTestResult {
  tStatistic: number;
  pValue: number;
  df: number;
  confidenceInterval: [number, number];
  rejectNull: boolean;
  interpretation: string;
}

export interface TTestPairedResult {
  tStatistic: number;
  pValue: number;
  df: number;
  meanDiff: number;
  rejectNull: boolean;
  interpretation: string;
}

export interface AnovaResult {
  fStatistic: number;
  pValue: number;
  dfBetween: number;
  dfWithin: number;
  rejectNull: boolean;
  interpretation: string;
}

export interface ChiSquareResult {
  chiSquare: number;
  pValue: number;
  df: number;
  rejectNull: boolean;
  interpretation: string;
}

export interface CorrelationResult {
  r: number;
  rSquared: number;
  pValue: number;
  interpretation: string;
}

// Regression Types
export interface LinearRegressionResult {
  slope: number;
  intercept: number;
  rSquared: number;
  equation: string;
}

export interface MultipleRegressionResult {
  coefficients: number[];
  intercept: number;
  rSquared: number;
  adjustedRSquared: number;
  residuals: number[];
}

export interface PolynomialRegressionResult {
  coefficients: number[];
  rSquared: number;
  equation: string;
}

export interface LogisticRegressionResult {
  coefficients: number[];
  accuracy: number;
  confusionMatrix: {
    truePositive: number;
    trueNegative: number;
    falsePositive: number;
    falseNegative: number;
  };
}

// Time Series Types
export interface ACFResult {
  lags: number[];
  acfValues: number[];
  confidenceBounds: {
    upper: number;
    lower: number;
  };
  significantLags: number[];
}

export interface PACFResult {
  lags: number[];
  pacfValues: number[];
  confidenceBounds: {
    upper: number;
    lower: number;
  };
  suggestedAROrder: number;
}

export interface DecompositionResult {
  trend: number[];
  seasonal: number[];
  residual: number[];
}

export interface ARIMAResult {
  fitted: number[];
  forecast: number[];
  confidenceIntervals: {
    lower: number[];
    upper: number[];
  };
  aic: number;
}

export interface SARIMAXResult {
  fitted: number[];
  forecast: number[];
  confidenceIntervals: {
    lower: number[];
    upper: number[];
  };
  aic: number;
}

// Tool Definition Types
export interface ToolDefinition {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  handler: (args: unknown) => Promise<unknown>;
}
